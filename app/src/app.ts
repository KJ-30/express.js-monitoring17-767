import express, { Request, Response, NextFunction } from 'express';
import { config } from 'dotenv';
import { router } from './routes';
import metricsRouter, { metricsMiddleware, recordOrder } from './routes/metrics';
import { logger, traceMiddleware, RequestWithTrace, createLoggerWithTrace } from './config/logging';
import os from 'os';

config({ path: '.env' });

const app = express();

app.use(traceMiddleware);

app.use((req: Request, res: Response, next: NextFunction) => {
  const traceId = (req as RequestWithTrace).traceId;
  const requestLogger = createLoggerWithTrace(traceId);

  requestLogger.info({
    message: 'Incoming request',
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  next();
});

app.use(metricsMiddleware);
app.use(express.json());

const { PORT } = process.env;

app.get('/', (_: Request, res: Response): any => {
  return res.status(200).json({
    message: 'Hello world!',
  });
});

app.get('/ping', (_: Request, res: Response): any => {
  return res.status(200).json({
    message: `Served by: ${os.hostname()}`,
  });
});

app.use('/metrics', metricsRouter);

app.use(
  '/api/v1',
  (req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/create-post' && req.method === 'POST') {
      recordOrder('success', req.path);
    }
    next();
  },
  router,
);

app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  const traceId = (req as RequestWithTrace).traceId;
  const requestLogger = createLoggerWithTrace(traceId);

  requestLogger.error({
    message: 'Request error',
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
  });

  res.status(500).json({ error: 'Internal server error', trace_id: traceId });
});

app.listen(PORT, () => {
  logger.info(`Server running at port ${PORT}.....`);
  logger.info(`Served by: ${os.hostname()}`);
});
