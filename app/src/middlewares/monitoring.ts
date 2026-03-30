import { Request, Response, NextFunction } from "express";
import { metrics } from "../config/metrics";
import { logger } from "../config/logging";
import { v4 as uuidv4 } from "uuid";

export const monitoringMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const start = Date.now();
  const traceId = (req.headers["x-trace-id"] as string) || uuidv4();

  res.setHeader("X-Trace-Id", traceId);

  logger.http("Request started", traceId, {
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
  });

  const originalEnd = res.end.bind(res);
  let responseBody: any;

  const originalJson = res.json.bind(res);
  res.json = function (body: any) {
    responseBody = body;
    return originalJson(body);
  };

  res.end = function (chunk?: any, encoding?: any, cb?: any): Response {
    const duration = (Date.now() - start) / 1000;
    const route = req.route?.path || req.path;
    const statusCode = res.statusCode.toString();

    metrics.httpRequestsTotal.inc({
      method: req.method,
      route: route,
      status_code: statusCode,
    });

    metrics.responseTimeSeconds.observe(
      {
        method: req.method,
        route: route,
        status_code: statusCode,
      },
      duration
    );

    const logLevel = res.statusCode >= 400 ? "error" : "info";
    logger[logLevel]("Request completed", traceId, {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration.toFixed(3)}s`,
    });

    return originalEnd(chunk, encoding, cb);
  };

  next();
};

export const errorMonitoringMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const traceId = res.getHeader("X-Trace-Id") as string;

  logger.error("Request error", traceId, {
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
  });

  next(err);
};
