import { Router, Request, Response } from 'express';
import client from 'prom-client';
import { RequestWithTrace } from '../config/logging';

const router = Router();

const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({
  prefix: 'app_',
  labels: { service: 'express-api' }
});

const ordersTotal = new client.Counter({
  name: 'app_orders_total',
  help: 'Total number of orders processed',
  labelNames: ['status', 'endpoint']
});

const responseTimeHistogram = new client.Histogram({
  name: 'app_response_time_seconds',
  help: 'Response time histogram in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10]
});

const responseTimeSummary = new client.Summary({
  name: 'app_response_time_summary_seconds',
  help: 'Response time summary in seconds',
  labelNames: ['method', 'route', 'status_code'],
  percentiles: [0.5, 0.9, 0.95, 0.99]
});

const activeRequests = new client.Gauge({
  name: 'app_active_requests',
  help: 'Number of active requests being processed',
  labelNames: ['method', 'route']
});

const httpRequestsTotal = new client.Counter({
  name: 'app_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

const httpErrorsTotal = new client.Counter({
  name: 'app_http_errors_total',
  help: 'Total number of HTTP errors (status >= 400)',
  labelNames: ['method', 'route', 'status_code']
});

const databaseQueryDuration = new client.Histogram({
  name: 'app_database_query_duration_seconds',
  help: 'Database query duration histogram',
  labelNames: ['query_type', 'table'],
  buckets: [0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1]
});

export const metricsMiddleware = (req: Request, res: Response, next: () => void) => {
  const start = Date.now();
  const method = req.method;
  const route = req.route?.path || req.path;

  activeRequests.inc({ method, route });

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const statusCode = res.statusCode.toString();

    responseTimeHistogram.observe({ method, route, status_code: statusCode }, duration);
    responseTimeSummary.observe({ method, route, status_code: statusCode }, duration);
    httpRequestsTotal.inc({ method, route, status_code: statusCode });

    if (res.statusCode >= 400) {
      httpErrorsTotal.inc({ method, route, status_code: statusCode });
    }

    activeRequests.dec({ method, route });
  });

  next();
};

export const recordOrder = (status: string = 'success', endpoint: string = '/api/v1/create-post') => {
  ordersTotal.inc({ status, endpoint });
};

export const recordDatabaseQuery = (queryType: string, table: string, durationSeconds: number) => {
  databaseQueryDuration.observe({ query_type: queryType, table }, durationSeconds);
};

router.get('/', async (_req: Request, res: Response) => {
  try {
    res.set('Content-Type', client.register.contentType);
    const metrics = await client.register.metrics();
    res.end(metrics);
  } catch (error) {
    res.status(500).send(error);
  }
});

export { client, ordersTotal, responseTimeHistogram, databaseQueryDuration };

export default router;
