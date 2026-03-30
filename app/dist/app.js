"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = require("dotenv");
const routes_1 = require("./routes");
const metrics_1 = require("./routes/metrics");
const monitoring_1 = require("./middlewares/monitoring");
const logging_1 = require("./config/logging");
const os_1 = __importDefault(require("os"));
(0, dotenv_1.config)({ path: "/etc/express_env/.env" });
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use(monitoring_1.monitoringMiddleware);
const { PORT } = process.env;
app.get("/", (_, res) => {
    return res.status(200).json({
        message: "Hello world!",
    });
});
app.get("/ping", (_, res) => {
    return res.status(200).json({
        message: `Served by: ${os_1.default.hostname()}`,
    });
});
app.use("/metrics", metrics_1.metricsRouter);
app.use("/api/v1", routes_1.router);
app.use(monitoring_1.errorMonitoringMiddleware);
app.use((err, _req, res, _next) => {
    console.error(err.stack);
    res.status(500).json({
        statusCode: 500,
        message: "Internal Server Error",
    });
});
app.listen(PORT, () => {
    logging_1.logger.info(`Server running at port ${PORT}.....`);
    logging_1.logger.info(`Served by: ${os_1.default.hostname()}`);
});
