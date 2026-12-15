import amqp from "amqplib";
import { logger } from "./logger.js";

// ─── Queue names and retry rules (shared by the API and the worker) ──────────
export const QUEUE_NAME = "email_jobs";            // every email job goes here
export const DEAD_QUEUE_NAME = "email_jobs.dead";  // jobs that failed all retries
export const MAX_ATTEMPTS = 3;                       // 1 first try + 2 retries
export const RETRY_DELAY_MS = 2000;                  // wait before a retry (grows each time)
export const RECONNECT_BASE_MS = 2000;               // first wait before reconnecting
export const RECONNECT_MAX_MS = 30000;               // never wait longer than this

let connection = null;
let channel = null;
let reconnectTimer = null;
let reconnectAttempts = 0;

// Wait 2s, 4s, 8s ... up to 30s between reconnect attempts.
const nextReconnectDelay = () =>
    Math.min(RECONNECT_BASE_MS * 2 ** reconnectAttempts, RECONNECT_MAX_MS);

const scheduleReconnect = () => {
    if (reconnectTimer) return; // a reconnect is already planned

    const delay = nextReconnectDelay();
    reconnectAttempts += 1;
    logger.warn({ event: "rabbitmq_reconnect_scheduled", delayMs: delay }, "RabbitMQ reconnect scheduled");

    reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        connectRabbitMQ();
    }, delay);
};

/**
 * Connect the API to RabbitMQ.
 * It never throws: if RabbitMQ is down the API keeps running and this
 */
export const connectRabbitMQ = async () => {
    try {
        logger.info({ event: "rabbitmq_connecting" }, "connecting to RabbitMQ");
        connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();

        await channel.assertQueue(QUEUE_NAME, { durable: true });
        await channel.assertQueue(DEAD_QUEUE_NAME, { durable: true });

        // If the broker stops or the network drops, forget the old channel
        // (so publishing fails cleanly) and start reconnecting.
        connection.on("error", (err) => {
            logger.error({ errName: err?.name, errCode: err?.code, event: "rabbitmq_connection_error" }, "RabbitMQ connection error");
        });
        connection.on("close", () => {
            logger.warn({ event: "rabbitmq_connection_closed" }, "RabbitMQ connection closed");
            connection = null;
            channel = null;
            scheduleReconnect();
        });
        channel.on("error", (err) => {
            logger.error({ errName: err?.name, errCode: err?.code, event: "rabbitmq_channel_error" }, "RabbitMQ channel error");
        });

        reconnectAttempts = 0;
        logger.info({ event: "rabbitmq_connected" }, "RabbitMQ connected");
    } catch (error) {
        logger.error({ errName: error?.name, errCode: error?.code, event: "rabbitmq_connection_failed" }, "RabbitMQ connection failed");
        connection?.close().catch(() => { }); // do not leave a half-open connection
        connection = null;
        channel = null;
        scheduleReconnect();
    }
};

export const getRabbitChannel = () => {
    if (!channel) {
        throw new Error("RabbitMQ channel not initialized");
    }

    return channel;
};