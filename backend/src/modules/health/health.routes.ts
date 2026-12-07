import { Router } from "express";
import { env } from "../../config/env.ts";
import { logger } from "../../infrastructure/logger.ts";
import { prisma } from "../../infrastructure/prisma.ts";

export const healthRouter = Router();

healthRouter.get("/", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

healthRouter.get("/ready", async (_request, response) => {
  if (!env.DATABASE_URL || !prisma) {
    response.status(503).json({
      status: "not_ready",
      dependencies: { database: "not_configured" },
    });
    return;
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({
      status: "ready",
      dependencies: { database: "available" },
    });
  } catch (error) {
    logger.error({ err: error }, "Database readiness check failed");
    response.status(503).json({
      status: "not_ready",
      dependencies: { database: "unavailable" },
    });
  }
});
