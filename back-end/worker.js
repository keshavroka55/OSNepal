import amqp from "amqplib";
import "dotenv/config";
import {
    QUEUE_NAME,
    DEAD_QUEUE_NAME,
    MAX_ATTEMPTS,
    RETRY_DELAY_MS,
    RECONNECT_BASE_MS,
} from "./src/config/rabbitmq.js";

import { sendNotificationEmail } from "./src/services/email/notificationEmail.js";
import { sendWelcomeEmail } from "./src/services/email/welcomeEmail.js";
import { logger } from "./src/config/logger.js";
import * as Sentry from "@sentry/node";


// Which function sends which email, chosen by the job's event label
const handlers = {
    USER_REGISTERED: sendWelcomeEmail,
    NOTIFICATION: sendNotificationEmail,
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));


const handleFailure = async (channel, message, error) => {
    const headers = message.properties.headers ?? {};
    const attemptsDone = (headers["x-retries"] ?? 0) + 1;

    if (attemptsDone >= MAX_ATTEMPTS) {
        // sencry implementation one
        Sentry.withScope((scope) => {
            scope.setTag("service", "worker");
            scope.setTag("event", "email_job_failed");
            scope.setExtra("attemptsDone", attemptsDone);
            Sentry.captureException(error);
        });

        logger.error({ errName: error?.name, errCode: error?.code, event: "email_job_failed", attemptsDone }, "email job failed; moving to dead queue");
        channel.sendToQueue(DEAD_QUEUE_NAME, message.content, {
            persistent: true,
            headers: { ...headers, "x-retries": attemptsDone, "x-last-error": String(error.message) },
        });
    } else {
        logger.warn({ errName: error?.name, errCode: error?.code, event: "email_job_retry", attemptsDone }, "email job failed; retrying");
        await sleep(RETRY_DELAY_MS * attemptsDone);
        channel.sendToQueue(QUEUE_NAME, message.content, {
            persistent: true,
            headers: { ...headers, "x-retries": attemptsDone },
        });
    }

    channel.ack(message);
};

const handleMessage = (channel) => async (message) => {
    if (!message) return; // RabbitMQ cancelled this consumer

    try {
        const event = JSON.parse(message.content.toString());
        logger.debug({ event: "email_job_received", emailJob: event.event }, "email job received");

        // Pick the right sender for this job
        const handler = handlers[event.event];
        if (!handler) {
            logger.warn({ event: "email_job_unknown", emailJob: event.event }, "unknown email job; dropping");
            channel.ack(message); // ack it, otherwise it would come back forever
            return;
        }

        await handler(event.data);   // welcome OR notification email

        channel.ack(message);        // only acknowledge once the email was really sent
        logger.info({ event: "email_sent", emailJob: event.event }, "email sent");
    } catch (error) {
        await handleFailure(channel, message, error); // same retry logic as before
    }
};

const startWorker = async () => {
    let connection;

    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertQueue(QUEUE_NAME, { durable: true });
        await channel.assertQueue(DEAD_QUEUE_NAME, { durable: true });
        channel.prefetch(5);

        // If RabbitMQ goes away, start again instead of staying dead.
        connection.on("error", (err) => {
            logger.error({ errName: err?.name, errCode: err?.code, event: "rabbitmq_connection_error" }, "RabbitMQ connection error");
        });
        connection.on("close", () => {
            logger.warn({ event: "rabbitmq_connection_closed" }, "RabbitMQ connection closed; reconnecting");
            setTimeout(startWorker, RECONNECT_BASE_MS);
        });

        const { consumerTag } = await channel.consume(QUEUE_NAME, handleMessage(channel));
        logger.info({ event: "rabbitmq_consumer_started", queue: QUEUE_NAME, consumerTag }, "RabbitMQ consumer started");
        logger.info({ event: "rabbitmq_worker_started", queue: QUEUE_NAME }, "RabbitMQ worker connected");
    } catch (error) {
        logger.error({ errName: error?.name, errCode: error?.code, event: "rabbitmq_worker_start_failed" }, "RabbitMQ worker failed to start");
        connection?.close().catch(() => { });
        setTimeout(startWorker, RECONNECT_BASE_MS);
    }
};

startWorker();

