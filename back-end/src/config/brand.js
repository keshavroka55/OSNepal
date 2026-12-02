
import { config } from "./config.js";

// Centralized branding and email configuration.
export const BRAND = {
    name: "Open Source Nepal",
    shortName: "OSNepal",
    emoji: "🇳🇵",

    clientUrl:
        config.CLIENT_URL || "https://osnepal.keshavroka.com.np",

    from: config.EMAIL_FROM,

    resetExpiry: "1 hour",
    verifyExpiry: "24 hours",

    colors: {
        primary: "#2563eb",
        primaryDark: "#1d4ed8",
        onPrimary: "#ffffff",

        ink: "#111827",
        text: "#374151",
        muted: "#6b7280",

        bg: "#f9fafb",
        card: "#ffffff",
        footerBg: "#f3f4f6",

        border: "#e5e7eb",
        success: "#16a34a",
        danger: "#dc2626",
    },
};
