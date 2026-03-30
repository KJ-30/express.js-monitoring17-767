import winston from 'winston';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.json()
);

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: {
    service: 'express-api'
  },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
        winston.format.printf(({ timestamp, level, message, trace_id, ...meta }) => {
          return JSON.stringify({
            timestamp,
            level,
            message,
            trace_id: trace_id || 'N/A',
            ...meta
          });
        })
      )
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      format: logFormat
    }),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: logFormat
    })
  ]
});

export interface RequestWithTrace extends Request {
  traceId: string;
}

export const traceMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const traceId = randomUUID();
  (req as RequestWithTrace).traceId = traceId;
  res.setHeader('X-Trace-ID', traceId);
  next();
};

export const createLoggerWithTrace = (traceId: string) => {
  return logger.child({ trace_id: traceId });
};
