import { Request, Response } from "express";
import pool from "../db";
import { metrics } from "../config/metrics";
import { logger } from "../config/logging";

export const updatePost = async (req: Request, res: Response): Promise<any> => {
  const traceId = res.getHeader("X-Trace-Id") as string;
  const startTime = Date.now();

  try {
    const { id } = req.params;
    const { title, description, tags } = req.body;

    const data = await pool.query(
      "UPDATE post SET title = $1, description = $2, tags = tags || $3, updated_at = NOW() WHERE uuid = $4 RETURNING *",
      [title, description, tags, id]
    );

    const duration = (Date.now() - startTime) / 1000;
    metrics.dbQueryDurationSeconds.observe(
      { operation: "UPDATE", table: "post" },
      duration
    );
    metrics.postsUpdatedTotal.inc();

    logger.info("Post updated successfully", traceId, {
      postId: id,
      duration: `${duration.toFixed(3)}s`,
    });

    res.status(200).json({
      data: data.rows[0],
    });
  } catch (error: string | any) {
    metrics.dbQueryErrorsTotal.inc({ operation: "UPDATE", table: "post" });
    logger.error("Failed to update post", traceId, { error: error.message });

    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
};
