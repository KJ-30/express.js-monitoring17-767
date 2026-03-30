"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const uuid_1 = require("uuid");
class Logger {
    getTraceId() {
        return (0, uuid_1.v4)();
    }
    formatLogEntry(level, message, traceId, additionalFields = {}) {
        return Object.assign({ timestamp: new Date().toISOString(), level,
            message, trace_id: traceId }, additionalFields);
    }
    log(level, message, traceId, additionalFields) {
        const id = traceId || this.getTraceId();
        const logEntry = this.formatLogEntry(level, message, id, additionalFields);
        console.log(JSON.stringify(logEntry));
    }
    info(message, traceId, additionalFields) {
        this.log("info", message, traceId, additionalFields);
    }
    error(message, traceId, additionalFields) {
        this.log("error", message, traceId, additionalFields);
    }
    warn(message, traceId, additionalFields) {
        this.log("warn", message, traceId, additionalFields);
    }
    debug(message, traceId, additionalFields) {
        this.log("debug", message, traceId, additionalFields);
    }
    http(message, traceId, additionalFields) {
        this.log("http", message, traceId, additionalFields);
    }
}
exports.logger = new Logger();
