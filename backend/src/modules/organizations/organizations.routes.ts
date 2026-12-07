import { Router } from "express";
import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { AppError } from "../../common/errors/app-error.ts";
import { validateBody } from "../../common/middleware/validate-body.ts";
import { authenticate, authorize } from "../auth/auth.middleware.ts";
import { OrganizationsRepository } from "./organizations.repository.ts";

export function createOrganizationsRouter(prisma: PrismaClient | undefined) {
  const router = Router();
  const repository = prisma ? new OrganizationsRepository(prisma) : undefined;

  router.use(authenticate(prisma));

  router.get("/", authorize("ADMINISTRATOR", "COOPERATIVE", "COORDINATOR"), async (_request, response, next) => {
    try {
      if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
      response.status(200).json({ data: await repository.list() });
    } catch (error) {
      next(error);
    }
  });

  router.post("/",
    authorize("ADMINISTRATOR"),
    validateBody(z.object({
      name: z.string().trim().min(2).max(150),
      type: z.enum(["COOPERATIVE", "TRANSPORT_OPERATOR", "STORAGE_FACILITY", "BUYER"]),
    })),
    async (request, response, next) => {
      try {
        if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
        const organization = await repository.create(request.body.name, request.body.type);
        response.status(201).json({ data: organization });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post("/:organizationId/memberships",
    authorize("ADMINISTRATOR", "COOPERATIVE"),
    validateBody(z.object({ userId: z.string().min(1) })),
    async (request, response, next) => {
      try {
        if (!repository) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable");
        const organizationId = request.params.organizationId;
        if (typeof organizationId !== "string") {
          throw new AppError(400, "VALIDATION_ERROR", "Invalid organization ID");
        }
        const membership = await repository.addMembership(organizationId, request.body.userId);
        response.status(201).json({ data: membership });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
