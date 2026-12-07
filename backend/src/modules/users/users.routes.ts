import { Router } from "express";
import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { AppError } from "../../common/errors/app-error.ts";
import { validateBody } from "../../common/middleware/validate-body.ts";
import { authenticate, authorize } from "../auth/auth.middleware.ts";
import { UsersRepository } from "./users.repository.ts";

const roleSchema = z.enum([
  "ADMINISTRATOR",
  "FARMER",
  "BUYER",
  "COOPERATIVE",
  "COORDINATOR",
  "TRANSPORT_OPERATOR",
  "DRIVER",
  "STORAGE_OPERATOR",
]);

export function createUsersRouter(prisma: PrismaClient | undefined) {
  const router = Router();
  const repository = prisma ? new UsersRepository(prisma) : undefined;

  router.use(authenticate(prisma), authorize("ADMINISTRATOR"));

  router.get("/", async (request, response, next) => {
    try {
      if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
      const page = Math.max(1, Number(request.query.page ?? 1));
      const limit = Math.min(100, Math.max(1, Number(request.query.limit ?? 20)));
      const [users, total] = await Promise.all([
        repository.list((page - 1) * limit, limit),
        repository.count(),
      ]);
      response.status(200).json({
        data: {
          items: users.map((user) => ({
            id: user.id,
            email: user.email,
            displayName: user.displayName,
            isActive: user.isActive,
            roles: user.roles.map((entry) => entry.role.name),
            createdAt: user.createdAt,
          })),
          pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
        },
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:userId/status",
    validateBody(z.object({ isActive: z.boolean() })),
    async (request, response, next) => {
      try {
        if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
        const userId = request.params.userId;
        if (typeof userId !== "string") throw new AppError(400, "VALIDATION_ERROR", "Invalid user ID");
        const user = await repository.setActive(userId, request.body.isActive);
        response.status(200).json({
          data: {
            id: user.id,
            displayName: user.displayName,
            isActive: user.isActive,
            roles: user.roles.map((entry) => entry.role.name),
          },
        });
      } catch (error) {
        next(error);
      }
    },
  );

  router.put("/:userId/roles",
    validateBody(z.object({ role: roleSchema })),
    async (request, response, next) => {
      try {
        if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
        const userId = request.params.userId;
        if (typeof userId !== "string") throw new AppError(400, "VALIDATION_ERROR", "Invalid user ID");
        await repository.assignRole(userId, request.body.role);
        response.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete("/:userId/roles/:role",
    async (request, response, next) => {
      try {
        if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
        const userId = request.params.userId;
        const roleParam = request.params.role;
        if (typeof userId !== "string" || typeof roleParam !== "string") {
          throw new AppError(400, "VALIDATION_ERROR", "Invalid route parameters");
        }
        const roleResult = roleSchema.safeParse(roleParam);
        if (!roleResult.success) throw new AppError(400, "VALIDATION_ERROR", "Invalid role");
        await repository.revokeRole(userId, roleResult.data);
        response.status(204).send();
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
