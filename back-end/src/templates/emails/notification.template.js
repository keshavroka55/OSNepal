import { emailLayout, heading, paragraph, button, emailText, escapeHtml } from "./layout.js";

const OPT_OUT = "You can turn these emails off in your account settings.";

export const notificationEmailHtml = ({ name, text, ctaUrl, ctaLabel }) =>
    emailLayout({
        title: escapeHtml(text),
        body: [heading(`Hi ${escapeHtml(name)},`), paragraph(escapeHtml(text)), button(ctaUrl, ctaLabel)].join(""),
        footer: paragraph(OPT_OUT, { small: true }),
    });

export const notificationEmailText = ({ name, text, ctaUrl }) =>
    emailText(`Hi ${name},`, text, `Open: ${ctaUrl}`, OPT_OUT);