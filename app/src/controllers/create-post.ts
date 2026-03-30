import { Request, Response } from "express";
import pool from "../db";
import { metrics } from "../config/metrics";
import { logger } from "../config/logging";

export const createPost = async (req: Request, res: Response): Promise<any> => {
  const traceId = res.getHeader("X-Trace-Id") as string;
  const startTime = Date.now();

  try {
    const { title, description, tags } = req.body;

    const data = await pool.query(
      "INSERT INTO post (title, description, tags) VALUES ($1, $2, $3) RETURNING *",
      [title, description, tags]
    );

    const duration = (Date.now() - startTime) / 1000;
    metrics.dbQueryDurationSeconds.observe(
      { operation: "INSERT", table: "post" },
      duration
    );
    metrics.postsCreatedTotal.inc();

    logger.info("Post created successfully", traceId, {
      postId: data.rows[0].uuid,
      duration: `${duration.toFixed(3)}s`,
    });

    return res.status(201).json({
      data: data.rows[0],
    });
  } catch (error: string | any) {
    metrics.dbQueryErrorsTotal.inc({ operation: "INSERT", table: "post" });
    logger.error("Failed to create post", traceId, { error: error.message });

    return res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
};
