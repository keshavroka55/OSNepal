import { randomUUID } from "node:crypto";
import pinoHttp from "pino-http";
import { logger } from "../config/logger.js";

const SKIP = ["/api/health", "/api/ready", "/metrics"];

// The URL without its query string, which may contain secrets.
const pathOf = (req) => (req.originalUrl || req.url).split("?")[0];

// Gives the pattern, e.g. "/api/users/:id", so real ids and names are not logged.
const routeOf = (req) => {
  if (!req.route) return "unmatched";
  const url = pathOf(req).split("/").filter(Boolean);
  const pattern = String(req.route.path).split("/").filter(Boolean);
  return "/" + [...url.slice(0, url.length - pattern.length), ...pattern].join("/");
};

// The fields written when a request finishes.
const fields = (req, res, val) => ({
  userId: req.user?.id,
  method: req.method,
  route: routeOf(req),
  status: res.statusCode,
  durationMs: val.durationMs,
  event: "http_request",
});

export const requestLogger = pinoHttp({
  logger,
  quietReqLogger: true,
  // Do not log raw requests and responses (headers, cookies, query string).
  serializers: { req: () => undefined, res: () => undefined },
  customAttributeKeys: { reqId: "requestId", responseTime: "durationMs" },

  // Reuse a safe incoming x-request-id, or make a new one.
  genReqId: (req, res) => {
    const incoming = req.headers["x-request-id"];
    const id = /^[\w-]{1,64}$/.test(incoming ?? "") ? incoming : randomUUID();
    res.setHeader("x-request-id", id);
    return id;
  },

  autoLogging: { ignore: (req) => SKIP.includes(pathOf(req)) },
  customLogLevel: (req, res, err) =>
    res.statusCode >= 500 || err ? "error" : res.statusCode >= 400 ? "warn" : "info",
  customSuccessObject: (req, res, val) => fields(req, res, val),
  customErrorObject: (req, res, err, val) => fields(req, res, val),
  customSuccessMessage: () => "request completed",
  customErrorMessage: () => "request failed",
});

/* 
What and why: this gives every request an ID and writes one log line when it finishes.
It reads userId at the end, after your auth middleware has set it. 
*/