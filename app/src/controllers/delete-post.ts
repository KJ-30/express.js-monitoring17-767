import { Request, Response } from "express";
import pool from "../db";
import { metrics } from "../config/metrics";
import { logger } from "../config/logging";

export const deletePost = async (req: Request, res: Response): Promise<any> => {
  const traceId = res.getHeader("X-Trace-Id") as string;
  const startTime = Date.now();

  try {
    const { id } = req.params;

    const deletedRow = await pool.query(
      "DELETE FROM post WHERE uuid = $1 RETURNING *",
      [id]
    );

    const duration = (Date.now() - startTime) / 1000;
    metrics.dbQueryDurationSeconds.observe(
      { operation: "DELETE", table: "post" },
      duration
    );
    metrics.postsDeletedTotal.inc();

    logger.info("Post deleted successfully", traceId, {
      postId: id,
      duration: `${duration.toFixed(3)}s`,
    });

    return res.status(200).json({
      message: `Post with id ${id} successfully deleted`,
      data: deletedRow.rows[0],
    });
  } catch (error: string | any) {
    metrics.dbQueryErrorsTotal.inc({ operation: "DELETE", table: "post" });
    logger.error("Failed to delete post", traceId, { error: error.message });

    res.status(500).json({
      statusCode: 500,
      message: error.message,
    });
  }
};
