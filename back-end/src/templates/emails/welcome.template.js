
import { BRAND } from "../../config/brand.js";
import {
    emailLayout,
    heading,
    paragraph,
    checklist,
    button,
    emailText,
    escapeHtml,
} from "./layout.js";

export const welcomeEmailHtml = ({ name, ctaUrl }) =>
    emailLayout({
        title: `Welcome to ${BRAND.name}`,
        body: [
            heading(`Welcome to OSNepal, ${escapeHtml(name)}! 🇳🇵`),

            paragraph(
                `Thanks for joining <strong>${BRAND.name}</strong>. We're glad to have you as part of Nepal's growing developer and open-source community.`
            ),

            paragraph(
                "Here's what you can do on OSNepal:"
            ),

            checklist([
                "Discover startups, open-source projects, and ideas from Nepal.",
                "Share your projects and get feedback from other builders.",
                "Connect with developers, founders, and contributors.",
                "Find people to collaborate with and contribute to projects.",
                "Explore opportunities and grow together with the community.",
            ]),

            paragraph(
                "Whether you're building something new, learning, or looking to contribute, OSNepal is a place to connect with people building in Nepal."
            ),

            button(ctaUrl, "Explore OSNepal"),
        ].join(""),

        footer: paragraph(
            `Keep building and keep contributing!<br/><strong style="color:${BRAND.colors.ink};">The ${BRAND.name} Team</strong>`,
            { small: true }
        ),
    });

export const welcomeEmailText = ({ name, ctaUrl }) =>
    emailText(
        `Welcome to ${BRAND.name}, ${name}!`,
        `Thanks for joining Nepal's developer and open-source community.

Your account is ready.

On OSNepal, you can:
- Discover startups, open-source projects, and ideas.
- Share projects and receive feedback.
- Connect with developers and founders.
- Find contributors and collaboration opportunities.

Start exploring: ${ctaUrl}

Keep building and keep contributing!
The ${BRAND.name} Team`
    );
