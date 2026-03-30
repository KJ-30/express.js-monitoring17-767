import { v4 as uuidv4 } from "uuid";

interface LogEntry {
  timestamp: string;
  level: string;
  message: string;
  trace_id: string;
  [key: string]: any;
}

class Logger {
  private getTraceId(): string {
    return uuidv4();
  }

  private formatLogEntry(
    level: string,
    message: string,
    traceId: string,
    additionalFields: Record<string, any> = {}
  ): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      trace_id: traceId,
      ...additionalFields,
    };
  }

  private log(
    level: string,
    message: string,
    traceId?: string,
    additionalFields?: Record<string, any>
  ): void {
    const id = traceId || this.getTraceId();
    const logEntry = this.formatLogEntry(level, message, id, additionalFields);
    console.log(JSON.stringify(logEntry));
  }

  info(message: string, traceId?: string, additionalFields?: Record<string, any>): void {
    this.log("info", message, traceId, additionalFields);
  }

  error(
    message: string,
    traceId?: string,
    additionalFields?: Record<string, any>
  ): void {
    this.log("error", message, traceId, additionalFields);
  }

  warn(
    message: string,
    traceId?: string,
    additionalFields?: Record<string, any>
  ): void {
    this.log("warn", message, traceId, additionalFields);
  }

  debug(
    message: string,
    traceId?: string,
    additionalFields?: Record<string, any>
  ): void {
    this.log("debug", message, traceId, additionalFields);
  }

  http(
    message: string,
    traceId?: string,
    additionalFields?: Record<string, any>
  ): void {
    this.log("http", message, traceId, additionalFields);
  }
}

export const logger = new Logger();
