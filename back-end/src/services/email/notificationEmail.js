import { transporter, EMAIL_APP_NAME, EMAIL_CLIENT_URL, EMAIL_FROM } from "./transporter.js";
import { notificationEmailHtml, notificationEmailText } from "../../templates/emails/notification.template.js";

// Subject and button label per notification type
const COPY = {
    JOIN_REQUEST:  { subject: "New join request", cta: "View request" },
    JOIN_ACCEPTED: { subject: "Your request was accepted", cta: "Open project" },
    JOIN_REJECTED: { subject: "Update on your join request", cta: "View details" },
    CONNECTION:    { subject: "New connection request", cta: "View request" },
    COMMENT:       { subject: "New comment on your project", cta: "View comment" },
    REPLY:         { subject: "New reply", cta: "View reply" },
    UPVOTE:        { subject: "Someone liked your project", cta: "View project" },
    POST_VOTE:     { subject: "Someone liked your post", cta: "View post" },
    POST_COMMENT:  { subject: "New comment on your post", cta: "View comment" },
    MESSAGE:       { subject: "New message", cta: "Open messages" },
    BADGE:         { subject: "You earned a badge", cta: "View profile" },
    LEADERBOARD:   { subject: "Your leaderboard result", cta: "View leaderboard" },
};
const FALLBACK = { subject: "New notification", cta: "Open OSNepal" };

export const sendNotificationEmail = async ({ to, name, type, text, link }) => {
    const copy = COPY[type] ?? FALLBACK;
    // Notification links are stored as paths like "/projects/my-app"
    const ctaUrl = `${EMAIL_CLIENT_URL}${link ?? ""}`;
    const data = { name, text, ctaUrl, ctaLabel: copy.cta };

    return transporter.sendMail({
        from: EMAIL_FROM,
        to,
        subject: `${copy.subject} | ${EMAIL_APP_NAME}`,
        html: notificationEmailHtml(data),
        text: notificationEmailText(data),
    });
};