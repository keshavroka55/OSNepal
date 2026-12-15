import "dotenv/config"; // load .env before reading NODE_ENV
import pino from "pino";

// The API and the worker share this file, so work out which one is running.
const service = process.argv[1]?.endsWith("worker.js") ? "worker" : "api";

export const logger = pino({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  base: { service },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      'res.headers["set-cookie"]',
      "password",
      "token",
      "accessToken",
      "refreshToken",
      "*.password",
      "*.token",
      "*.accessToken",
      "*.refreshToken",
    ],
    censor: "[REDACTED]",
  },
});