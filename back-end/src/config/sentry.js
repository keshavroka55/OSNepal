import "dotenv/config";
import * as Sentry from "@sentry/node";

Sentry.init({
    dsn: process.env.SENTRY_DSN,

    environment:
        process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "development",

    release: process.env.SENTRY_RELEASE,

    sendDefaultPii: false,

    tracesSampleRate: 0,

    beforeSend(event) {
        if (event.request) {
            delete event.request.cookies;
            delete event.request.data;

            if (event.request.headers) {
                for (const key of Object.keys(event.request.headers)) {
                    if (["authorization", "cookie", "set-cookie"].includes(key.toLowerCase())) {
                        delete event.request.headers[key];
                    }
                }
            }

            if (event.request.url) {
                try {
                    const url = new URL(event.request.url);
                    url.search = "";
                    url.hash = "";
                    event.request.url = url.toString();
                } catch {
                    // Leave an unparseable URL unchanged.
                }
            }
        }

        return event;
    },
});