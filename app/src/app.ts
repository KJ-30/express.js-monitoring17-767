import express, { Request, Response, NextFunction } from "express";
import { config } from "dotenv";
import { router } from "./routes";
import { metricsRouter } from "./routes/metrics";
import { monitoringMiddleware, errorMonitoringMiddleware } from "./middlewares/monitoring";
import { logger } from "./config/logging";
import os from "os";

config({ path: "/etc/express_env/.env" });

const app = express();

app.use(express.json());

app.use(monitoringMiddleware);

const { PORT } = process.env;

app.get("/", (_: Request, res: Response): any => {
  return res.status(200).json({
    message: "Hello world!",
  });
});

app.get("/ping", (_: Request, res: Response): any => {
  return res.status(200).json({
    message: `Served by: ${os.hostname()}`,
  });
});

app.use("/metrics", metricsRouter);

app.use("/api/v1", router);

app.use(errorMonitoringMiddleware);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    statusCode: 500,
    message: "Internal Server Error",
  });
});

app.listen(PORT, () => {
  logger.info(`Server running at port ${PORT}.....`);
  logger.info(`Served by: ${os.hostname()}`);
});
