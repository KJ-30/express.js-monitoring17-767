import { Registry, Counter, Histogram, collectDefaultMetrics } from "prom-client";

const register = new Registry();

collectDefaultMetrics({ register });

const httpRequestsTotal = new Counter({
  name: "app_http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
  registers: [register],
});

const responseTimeSeconds = new Histogram({
  name: "app_response_time_seconds",
  help: "Response time in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 1.0, 2.0, 5.0],
  registers: [register],
});

const ordersTotal = new Counter({
  name: "app_orders_total",
  help: "Total number of orders created",
  labelNames: ["status"],
  registers: [register],
});

const postsCreatedTotal = new Counter({
  name: "app_posts_created_total",
  help: "Total number of posts created",
  registers: [register],
});

const postsUpdatedTotal = new Counter({
  name: "app_posts_updated_total",
  help: "Total number of posts updated",
  registers: [register],
});

const postsDeletedTotal = new Counter({
  name: "app_posts_deleted_total",
  help: "Total number of posts deleted",
  registers: [register],
});

const dbQueryDurationSeconds = new Histogram({
  name: "app_db_query_duration_seconds",
  help: "Database query duration in seconds",
  labelNames: ["operation", "table"],
  buckets: [0.001, 0.005, 0.015, 0.05, 0.1, 0.2, 0.5, 1.0],
  registers: [register],
});

const dbQueryErrorsTotal = new Counter({
  name: "app_db_query_errors_total",
  help: "Total number of database query errors",
  labelNames: ["operation", "table"],
  registers: [register],
});

const metrics = {
  httpRequestsTotal,
  responseTimeSeconds,
  ordersTotal,
  postsCreatedTotal,
  postsUpdatedTotal,
  postsDeletedTotal,
  dbQueryDurationSeconds,
  dbQueryErrorsTotal,
};

export { register, metrics };
