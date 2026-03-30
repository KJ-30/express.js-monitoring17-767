import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  trace_id: string;
  [key: string]: unknown;
}

declare global {
  namespace Express {
    interface Request {
      traceId?: string;
    }
  }
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLogLevel: LogLevel = (process.env.LOG_LEVEL as LogLevel) || "info";

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLogLevel];
}

function formatLog(level: LogLevel, message: string, traceId: string, additionalFields?: Record<string, unknown>): string {
  const logEntry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    trace_id: traceId,
    ...additionalFields,
  };
  return JSON.stringify(logEntry);
}

export function generateTraceId(): string {
  return randomUUID();
}

export const logger = {
  debug: (message: string, traceId: string = "system", additionalFields?: Record<string, unknown>): void => {
    if (shouldLog("debug")) {
      console.debug(formatLog("debug", message, traceId, additionalFields));
    }
  },
  info: (message: string, traceId: string = "system", additionalFields?: Record<string, unknown>): void => {
    if (shouldLog("info")) {
      console.info(formatLog("info", message, traceId, additionalFields));
    }
  },
  warn: (message: string, traceId: string = "system", additionalFields?: Record<string, unknown>): void => {
    if (shouldLog("warn")) {
      console.warn(formatLog("warn", message, traceId, additionalFields));
    }
  },
  error: (message: string, traceId: string = "system", additionalFields?: Record<string, unknown>): void => {
    if (shouldLog("error")) {
      console.error(formatLog("error", message, traceId, additionalFields));
    }
  },
};

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const traceId = (req.headers["x-trace-id"] as string) || generateTraceId();
  req.traceId = traceId;
  res.setHeader("X-Trace-Id", traceId);

  const startTime = Date.now();

  logger.info("Incoming request", traceId, {
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
    user_agent: req.headers["user-agent"],
  });

  const originalEnd = res.end;
  res.end = function (this: Response, ...args: Parameters<typeof res.end>): Response {
    const responseTime = Date.now() - startTime;
    
    logger.info("Request completed", traceId, {
      method: req.method,
      path: req.path,
      status_code: res.statusCode,
      response_time_ms: responseTime,
    });

    return originalEnd.apply(this, args);
  } as typeof res.end;

  next();
}

export function errorLogger(err: Error, req: Request, res: Response, next: NextFunction): void {
  const traceId = req.traceId || "unknown";
  
  logger.error("Request error", traceId, {
    method: req.method,
    path: req.path,
    error_name: err.name,
    error_message: err.message,
    stack: err.stack,
  });

  next(err);
}

export default logger;
