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
exports.updatePost = void 0;
const db_1 = __importDefault(require("../db"));
const metrics_1 = require("../config/metrics");
const logging_1 = require("../config/logging");
const updatePost = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const traceId = res.getHeader("X-Trace-Id");
    const startTime = Date.now();
    try {
        const { id } = req.params;
        const { title, description, tags } = req.body;
        const data = yield db_1.default.query("UPDATE post SET title = $1, description = $2, tags = tags || $3, updated_at = NOW() WHERE uuid = $4 RETURNING *", [title, description, tags, id]);
        const duration = (Date.now() - startTime) / 1000;
        metrics_1.metrics.dbQueryDurationSeconds.observe({ operation: "UPDATE", table: "post" }, duration);
        metrics_1.metrics.postsUpdatedTotal.inc();
        logging_1.logger.info("Post updated successfully", traceId, {
            postId: id,
            duration: `${duration.toFixed(3)}s`,
        });
        res.status(200).json({
            data: data.rows[0],
        });
    }
    catch (error) {
        metrics_1.metrics.dbQueryErrorsTotal.inc({ operation: "UPDATE", table: "post" });
        logging_1.logger.error("Failed to update post", traceId, { error: error.message });
        res.status(500).json({
            statusCode: 500,
            message: error.message,
        });
    }
});
exports.updatePost = updatePost;
