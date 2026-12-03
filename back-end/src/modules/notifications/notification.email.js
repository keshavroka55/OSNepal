import prisma from "../../prisma.js";
import redis from "../../lib/redis.js";
import { publishEmailJob } from "../../events/emailJobs.js";

// Types that send an email, and the minimum seconds between emails of that type
// for the same person + project/sender. 0 = email every time.
// Types not listed here (FOLLOW, FEATURED, ...) stay in-app only.
const EMAIL_RULES = {
    JOIN_REQUEST: 0, JOIN_ACCEPTED: 0, JOIN_REJECTED: 0, CONNECTION: 0,
    BADGE: 0, LEADERBOARD: 0,
    COMMENT: 600, REPLY: 600, POST_COMMENT: 600,
    UPVOTE: 3600, POST_VOTE: 3600,
    MESSAGE: 1800,
};

// true = OK to send. One Redis key that expires by itself.
async function passesThrottle(userId, type, scope, seconds) {
    if (!seconds) return true;
    try {
        const key = `email-throttle:${userId}:${type}:${scope}`;
        return (await redis.set(key, "1", "EX", seconds, "NX")) === "OK";
    } catch {
        return true; // Redis down: better to send than to lose the email
    }
}

// Safe to call without await: it handles its own errors.
export async function queueNotificationEmail({ userId, actorId = null, type, startupId = null, message = null, link = null }) {
    try {
        const seconds = EMAIL_RULES[type];
        if (seconds === undefined) return; // in-app only

        const [user, actor] = await Promise.all([
            prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true, emailNotifications: true } }),
            actorId ? prisma.user.findUnique({ where: { id: actorId }, select: { name: true } }) : null,
        ]);
        if (!user?.email || !user.emailNotifications) return; // opted out

        if (!(await passesThrottle(userId, type, startupId ?? actorId ?? "-", seconds))) return;

        // In-app text has no name ("wants to join X"), so add who did it
        const body = message ?? "You have a new notification";
        const text = actor ? `${actor.name} ${body}` : body;

        publishEmailJob("NOTIFICATION", { to: user.email, name: user.name, type, text, link });
    } catch (err) {
        console.warn("queueNotificationEmail failed:", err.message);
    }
}