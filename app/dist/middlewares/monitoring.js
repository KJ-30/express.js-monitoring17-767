"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMonitoringMiddleware = exports.monitoringMiddleware = void 0;
const metrics_1 = require("../config/metrics");
const logging_1 = require("../config/logging");
const uuid_1 = require("uuid");
const monitoringMiddleware = (req, res, next) => {
    const start = Date.now();
    const traceId = req.headers["x-trace-id"] || (0, uuid_1.v4)();
    res.setHeader("X-Trace-Id", traceId);
    logging_1.logger.http("Request started", traceId, {
        method: req.method,
        path: req.path,
        query: req.query,
        ip: req.ip,
    });
    const originalEnd = res.end.bind(res);
    let responseBody;
    const originalJson = res.json.bind(res);
    res.json = function (body) {
        responseBody = body;
        return originalJson(body);
    };
    res.end = function (chunk, encoding, cb) {
        var _a;
        const duration = (Date.now() - start) / 1000;
        const route = ((_a = req.route) === null || _a === void 0 ? void 0 : _a.path) || req.path;
        const statusCode = res.statusCode.toString();
        metrics_1.metrics.httpRequestsTotal.inc({
            method: req.method,
            route: route,
            status_code: statusCode,
        });
        metrics_1.metrics.responseTimeSeconds.observe({
            method: req.method,
            route: route,
            status_code: statusCode,
        }, duration);
        const logLevel = res.statusCode >= 400 ? "error" : "info";
        logging_1.logger[logLevel]("Request completed", traceId, {
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            duration: `${duration.toFixed(3)}s`,
        });
        return originalEnd(chunk, encoding, cb);
    };
    next();
};
exports.monitoringMiddleware = monitoringMiddleware;
const errorMonitoringMiddleware = (err, req, res, next) => {
    const traceId = res.getHeader("X-Trace-Id");
    logging_1.logger.error("Request error", traceId, {
        method: req.method,
        path: req.path,
        error: err.message,
        stack: err.stack,
    });
    next(err);
};
exports.errorMonitoringMiddleware = errorMonitoringMiddleware;
