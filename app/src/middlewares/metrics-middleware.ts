import { Request, Response, NextFunction } from "express";
import { customMetrics } from "../routes/metrics";

export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  const originalEnd = res.end;
  res.end = function (this: Response, ...args: Parameters<typeof res.end>): Response {
    const duration = (Date.now() - startTime) / 1000;
    const route = req.route ? req.route.path : req.path;
    const method = req.method;
    const status = res.statusCode.toString();

    customMetrics.httpRequestsTotal.inc({
      method,
      route,
      status,
    });

    customMetrics.httpRequestDuration.observe(duration, {
      method,
      route,
      status,
    });

    return originalEnd.apply(this, args);
  } as typeof res.end;

  next();
}

export function trackOrder(status: string = "completed"): void {
  customMetrics.ordersTotal.inc({ status });
}

export function trackResponseTime(durationSeconds: number, endpoint: string): void {
  customMetrics.responseTime.observe(durationSeconds, { endpoint });
}

export default metricsMiddleware;
