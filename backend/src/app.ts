import cors from "cors";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { errorHandler, notFoundHandler } from "./common/middleware/error-handler.ts";
import { env } from "./config/env.ts";
import { logger } from "./infrastructure/logger.ts";
import { healthRouter } from "./modules/health/health.routes.ts";
import { createAuthRouter } from "./modules/auth/auth.routes.ts";
import { createUsersRouter } from "./modules/users/users.routes.ts";
import { createOrganizationsRouter } from "./modules/organizations/organizations.routes.ts";
import { prisma } from "./infrastructure/prisma.ts";

export const app = express();

app.use(helmet());
app.use(cors({ origin: env.WEB_ORIGIN }));
app.use(
  pinoHttp({
    logger,
    serializers: {
      req: (request) => ({
        method: request.method,
        url: request.url,
      }),
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/health", healthRouter);
app.use("/api/auth", createAuthRouter(prisma));
app.use("/api/users", createUsersRouter(prisma));
app.use("/api/organizations", createOrganizationsRouter(prisma));
app.use(notFoundHandler);
app.use(errorHandler);
