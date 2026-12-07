import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { AppError } from "../../common/errors/app-error.ts";
import { env } from "../../config/env.ts";
import { AuthRepository } from "./auth.repository.ts";
import type { AccessTokenPayload, AuthenticatedUser } from "./auth.types.ts";

export function authenticate(prisma: PrismaClient | undefined): RequestHandler {
  return async (request, _response, next) => {
    if (!prisma) {
      next(new AppError(503, "DATABASE_UNAVAILABLE", "Database is unavailable"));
      return;
    }
    if (!env.JWT_ACCESS_SECRET) {
      next(new AppError(503, "AUTH_CONFIGURATION_MISSING", "Authentication configuration is unavailable"));
      return;
    }

    const header = request.header("authorization");
    if (!header?.startsWith("Bearer ")) {
      next(new AppError(401, "UNAUTHENTICATED", "Authentication is required"));
      return;
    }

    try {
      const payload = jwt.verify(
        header.slice("Bearer ".length),
        env.JWT_ACCESS_SECRET,
      ) as AccessTokenPayload;
      if (payload.type !== "access") {
        throw new Error("Wrong token type");
      }

      const repository = new AuthRepository(prisma);
      const user = await repository.findUserById(payload.sub);
      if (!user || !user.isActive) {
        throw new Error("User unavailable");
      }

      request.user = {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        roles: user.roles.map((entry) => entry.role.name),
      } satisfies AuthenticatedUser;
      next();
    } catch {
      next(new AppError(401, "INVALID_ACCESS_TOKEN", "Access token is invalid"));
    }
  };
}

export function authorize(...allowedRoles: AuthenticatedUser["roles"][number][]): RequestHandler {
  return (request, _response, next) => {
    if (!request.user) {
      next(new AppError(401, "UNAUTHENTICATED", "Authentication is required"));
      return;
    }
    if (!allowedRoles.some((role) => request.user?.roles.includes(role))) {
      next(new AppError(403, "FORBIDDEN", "You do not have permission"));
      return;
    }
    next();
  };
}
