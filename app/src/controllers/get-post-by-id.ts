import { Request, Response } from "express";
import pool from "../db";
import { metrics } from "../config/metrics";
import { logger } from "../config/logging";

export const getPostByID = async (
  req: Request,
  res: Response
): Promise<any> => {
  const traceId = res.getHeader("X-Trace-Id") as string;
  const startTime = Date.now();

  try {
    const { id } = req.params;

    const data = await pool.query(
      "SELECT id, uuid, title, description, tags, TO_CHAR(created_at, 'Day DD Mon YYYY at HH:MI:SS AM') AS created_at, updated_at FROM post WHERE uuid = $1",
      [id]
    );

    const duration = (Date.now() - startTime) / 1000;
    metrics.dbQueryDurationSeconds.observe(
      { operation: "SELECT", table: "post" },
      duration
    );

    if (data.rows.length === 0) {
      logger.warn("Post not found", traceId, { postId: id });
      return res.status(404).json({
        statusCode: 404,
        message: `Post with id ${id} not found`,
      });
    }

    logger.info("Post retrieved successfully", traceId, {
      postId: id,
      duration: `${duration.toFixed(3)}s`,
    });

    return res.json({
      data: data.rows[0],
    });
  } catch (error: string | any) {
    metrics.dbQueryErrorsTotal.inc({ operation: "SELECT", table: "post" });
    logger.error("Failed to retrieve post", traceId, {
      postId: req.params.id,
      error: error.message,
    });

    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
};
