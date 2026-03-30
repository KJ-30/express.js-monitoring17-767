import { Router, Request, Response } from "express";
import { register, metrics } from "../config/metrics";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).end(error);
  }
});

export { router as metricsRouter, metrics };
