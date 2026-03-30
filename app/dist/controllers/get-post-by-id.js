"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPostByID = void 0;
const db_1 = __importDefault(require("../db"));
const metrics_1 = require("../config/metrics");
const logging_1 = require("../config/logging");
const getPostByID = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const traceId = res.getHeader("X-Trace-Id");
    const startTime = Date.now();
    try {
        const { id } = req.params;
        const data = yield db_1.default.query("SELECT id, uuid, title, description, tags, TO_CHAR(created_at, 'Day DD Mon YYYY at HH:MI:SS AM') AS created_at, updated_at FROM post WHERE uuid = $1", [id]);
        const duration = (Date.now() - startTime) / 1000;
        metrics_1.metrics.dbQueryDurationSeconds.observe({ operation: "SELECT", table: "post" }, duration);
        if (data.rows.length === 0) {
            logging_1.logger.warn("Post not found", traceId, { postId: id });
            return res.status(404).json({
                statusCode: 404,
                message: `Post with id ${id} not found`,
            });
        }
        logging_1.logger.info("Post retrieved successfully", traceId, {
            postId: id,
            duration: `${duration.toFixed(3)}s`,
        });
        return res.json({
            data: data.rows[0],
        });
    }
    catch (error) {
        metrics_1.metrics.dbQueryErrorsTotal.inc({ operation: "SELECT", table: "post" });
        logging_1.logger.error("Failed to retrieve post", traceId, {
            postId: req.params.id,
            error: error.message,
        });
        res.status(500).json({
            statusCode: 500,
            message: error.message,
        });
    }
});
exports.getPostByID = getPostByID;
