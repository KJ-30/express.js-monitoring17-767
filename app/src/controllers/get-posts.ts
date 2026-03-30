import { Request, Response } from "express";
import pool from "../db";
import { metrics } from "../config/metrics";
import { logger } from "../config/logging";

export const getPosts = async (_req: Request, res: Response): Promise<any> => {
  const traceId = res.getHeader("X-Trace-Id") as string;
  const startTime = Date.now();

  try {
    const data = await pool.query(
      "SELECT id, uuid, title, description, tags, TO_CHAR(created_at, 'Day DD Mon YYYY at HH:MI:SS AM') AS created_at, updated_at FROM post ORDER BY uuid ASC"
    );

    const duration = (Date.now() - startTime) / 1000;
    metrics.dbQueryDurationSeconds.observe(
      { operation: "SELECT", table: "post" },
      duration
    );

    logger.info("Posts retrieved successfully", traceId, {
      count: data.rows.length,
      duration: `${duration.toFixed(3)}s`,
    });

    return res.json({
      data: data.rows,
    });
  } catch (error: string | any) {
    metrics.dbQueryErrorsTotal.inc({ operation: "SELECT", table: "post" });
    logger.error("Failed to retrieve posts", traceId, { error: error.message });

    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
};
