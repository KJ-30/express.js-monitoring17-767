import express, { Request, Response } from "express";
import { config } from "dotenv";
import { router } from "./routes";
import { metricsRouter } from "./routes/metrics";
import { requestLogger, errorLogger, logger } from "./config/logging";
import { metricsMiddleware } from "./middlewares/metrics-middleware";
import os from "os";

config({ path: "/etc/express_env/.env" });

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(metricsMiddleware);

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

app.use(errorLogger);

app.listen(PORT, () => {
  logger.info(`Server running at port ${PORT}.....`);
  logger.info(`Served by: ${os.hostname()}`);
});
