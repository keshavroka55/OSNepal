import { ZodError } from "zod";
import { config } from "../config/config.js";
import * as Sentry from "@sentry/node";

// One place that decides what the client may see. Anything unexpected
// (database errors, stack traces) stays in server logs only.
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Invalid request data",
      details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  const status = err.status || err.statusCode || 500;

  if (status >= 500) {
    // Log the message and route, not the request body or headers (may hold tokens).
    req.log.error({ err, userId: req.user?.id, event: "server_error" }, "server error");
  }

  Sentry.withScope((scope) => {
    if (req.user?.id) {
      scope.setUser({ id: String(req.user.id) });
    }

    if (req.id) {
      scope.setTag("requestId", String(req.id));
    }

    scope.setTag("service", "api");
    Sentry.captureException(err);
  });

  // Only deliberate 4xx messages are safe to show; 5xx are generic in production.
  const message =
    status < 500 || !config.isProduction ? err.message : "Something went wrong";

  res.status(status).json({ message });
};
