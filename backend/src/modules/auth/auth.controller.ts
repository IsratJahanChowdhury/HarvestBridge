import type { RequestHandler } from "express";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { env } from "../../config/env.ts";
import { AuthService } from "./auth.service.ts";

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/api/auth",
  };
}

export class AuthController {
  private readonly service: AuthService | undefined;
  private readonly refreshCookieName: string;

  constructor(prisma: PrismaClient | undefined) {
    this.service = prisma ? new AuthService(prisma) : undefined;
    this.refreshCookieName = "harvestbridge_refresh";
  }

  register: RequestHandler = async (request, response, next) => {
    try {
      if (!this.service) {
        response.status(503).json({
          error: { code: "DATABASE_UNAVAILABLE", message: "Database is unavailable" },
        });
        return;
      }
      const session = await this.service.register(request.body);
      response.cookie(this.refreshCookieName, session.refreshToken, {
        ...cookieOptions(),
        maxAge: env.JWT_REFRESH_TTL_SECONDS * 1000,
      });
      response.status(201).json({
        data: { accessToken: session.accessToken, user: session.user },
      });
    } catch (error) {
      next(error);
    }
  };

  login: RequestHandler = async (request, response, next) => {
    try {
      if (!this.service) {
        response.status(503).json({
          error: { code: "DATABASE_UNAVAILABLE", message: "Database is unavailable" },
        });
        return;
      }
      const session = await this.service.login(request.body.email, request.body.password);
      response.cookie(this.refreshCookieName, session.refreshToken, {
        ...cookieOptions(),
        maxAge: env.JWT_REFRESH_TTL_SECONDS * 1000,
      });
      response.status(200).json({
        data: { accessToken: session.accessToken, user: session.user },
      });
    } catch (error) {
      next(error);
    }
  };

  refresh: RequestHandler = async (request, response, next) => {
    try {
      if (!this.service) {
        response.status(503).json({
          error: { code: "DATABASE_UNAVAILABLE", message: "Database is unavailable" },
        });
        return;
      }
      const refreshToken = request.cookies?.[this.refreshCookieName] as string | undefined;
      if (!refreshToken) {
        response.status(401).json({
          error: { code: "INVALID_REFRESH_TOKEN", message: "Refresh token is missing" },
        });
        return;
      }
      const session = await this.service.refresh(refreshToken);
      response.cookie(this.refreshCookieName, session.refreshToken, {
        ...cookieOptions(),
        maxAge: env.JWT_REFRESH_TTL_SECONDS * 1000,
      });
      response.status(200).json({
        data: { accessToken: session.accessToken, user: session.user },
      });
    } catch (error) {
      next(error);
    }
  };

  logout: RequestHandler = async (request, response, next) => {
    try {
      if (!this.service) {
        response.status(503).json({
          error: { code: "DATABASE_UNAVAILABLE", message: "Database is unavailable" },
        });
        return;
      }
      const refreshToken = request.cookies?.[this.refreshCookieName] as string | undefined;
      await this.service.logout(refreshToken, refreshToken ? undefined : request.user?.id);
      response.clearCookie(this.refreshCookieName, cookieOptions());
      response.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  me: RequestHandler = (request, response) => {
    response.status(200).json({ data: { user: request.user } });
  };
}
