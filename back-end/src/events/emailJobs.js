import { getRabbitChannel, QUEUE_NAME } from "../config/rabbitmq.js";

// One publisher for every email job. `event` tells the worker which email to send.
export const publishEmailJob = (event, data) => {
    try {
        const job = { event, data, createdAt: new Date().toISOString() };
        getRabbitChannel().sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(job)), { persistent: true });
        return true;
    } catch (error) {
        // A dead email queue must never break the user's action
        console.error(`Could not queue "${event}" email:`, error.message);
        return false;
    }
};