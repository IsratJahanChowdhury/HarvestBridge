import { Router } from "express";
import rateLimit from "express-rate-limit";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { validateBody } from "../../common/middleware/validate-body.ts";
import { authenticate } from "./auth.middleware.ts";
import { AuthController } from "./auth.controller.ts";
import { loginSchema, registerSchema } from "./dto/auth.dto.ts";

export function createAuthRouter(prisma: PrismaClient | undefined) {
  const router = Router();
  const controller = new AuthController(prisma);
  const sensitiveLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
  });

  router.post("/register", sensitiveLimiter, validateBody(registerSchema), controller.register);
  router.post("/login", sensitiveLimiter, validateBody(loginSchema), controller.login);
  router.post("/refresh", sensitiveLimiter, controller.refresh);
  router.post("/logout", authenticate(prisma), controller.logout);
  router.get("/me", authenticate(prisma), controller.me);
  return router;
}
