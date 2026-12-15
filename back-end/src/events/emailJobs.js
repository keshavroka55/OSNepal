import { getRabbitChannel, QUEUE_NAME } from "../config/rabbitmq.js";
import { logger } from "../config/logger.js";

// One publisher for every email job. `event` tells the worker which email to send.
export const publishEmailJob = (event, data) => {
    try {
        const job = { event, data, createdAt: new Date().toISOString() };
        getRabbitChannel().sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(job)), { persistent: true });
        return true;
    } catch (error) {
        // A dead email queue must never break the user's action
        logger.error({ errName: error?.name, errCode: error?.code, event: "email_job_queue_failed", emailJob: event }, "could not queue email job");
        return false;
    }
};