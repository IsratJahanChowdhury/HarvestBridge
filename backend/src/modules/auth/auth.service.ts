import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client.ts";
import { env } from "../../config/env.ts";
import { AppError } from "../../common/errors/app-error.ts";
import { AuthRepository } from "./auth.repository.ts";
import type {
  AccessTokenPayload,
  AuthenticatedUser,
  RefreshTokenPayload,
} from "./auth.types.ts";

const REFRESH_COOKIE = "harvestbridge_refresh";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function requireSecret(name: "JWT_ACCESS_SECRET" | "JWT_REFRESH_SECRET") {
  const secret = env[name];
  if (!secret) {
    throw new AppError(
      503,
      "AUTH_CONFIGURATION_MISSING",
      "Authentication configuration is unavailable",
    );
  }
  return secret;
}

export class AuthService {
  private readonly repository: AuthRepository;

  constructor(prisma: PrismaClient) {
    this.repository = new AuthRepository(prisma);
  }

  private toAuthenticatedUser(user: {
    id: string;
    email: string;
    displayName: string;
    roles: Array<{ role: { name: AuthenticatedUser["roles"][number] } }>;
  }): AuthenticatedUser {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      roles: user.roles.map((entry) => entry.role.name),
    };
  }

  private signAccessToken(user: AuthenticatedUser) {
    const payload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      type: "access",
    };
    return jwt.sign(payload, requireSecret("JWT_ACCESS_SECRET"), {
      expiresIn: env.JWT_ACCESS_TTL_SECONDS,
    });
  }

  private signRefreshToken(userId: string) {
    const payload: RefreshTokenPayload = {
      sub: userId,
      type: "refresh",
      jti: randomBytes(32).toString("hex"),
    };
    return jwt.sign(payload, requireSecret("JWT_REFRESH_SECRET"), {
      expiresIn: env.JWT_REFRESH_TTL_SECONDS,
    });
  }

  async register(input: {
    email: string;
    password: string;
    displayName: string;
    role: AuthenticatedUser["roles"][number];
  }) {
    const existing = await this.repository.findUserByEmail(input.email);
    if (existing) {
      throw new AppError(409, "EMAIL_ALREADY_EXISTS", "Email is already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.repository.createUser({
      ...input,
      passwordHash,
      roleName: input.role as
        | "FARMER"
        | "BUYER"
        | "COOPERATIVE"
        | "COORDINATOR"
        | "TRANSPORT_OPERATOR"
        | "DRIVER"
        | "STORAGE_OPERATOR",
    });
    const authenticated = this.toAuthenticatedUser(user);
    return this.issueSession(authenticated);
  }

  async login(email: string, password: string) {
    const user = await this.repository.findUserByEmail(email);
    if (!user || !user.isActive) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    return this.issueSession(this.toAuthenticatedUser(user));
  }

  async issueSession(user: AuthenticatedUser) {
    const accessToken = this.signAccessToken(user);
    const refreshToken = this.signRefreshToken(user.id);
    await this.repository.createRefreshToken(
      user.id,
      hashToken(refreshToken),
      new Date(Date.now() + env.JWT_REFRESH_TTL_SECONDS * 1000),
    );

    return {
      accessToken,
      refreshToken,
      user,
    };
  }

  async refresh(refreshToken: string) {
    let payload: RefreshTokenPayload;
    try {
      payload = jwt.verify(
        refreshToken,
        requireSecret("JWT_REFRESH_SECRET"),
      ) as RefreshTokenPayload;
    } catch {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid");
    }

    if (payload.type !== "refresh") {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid");
    }

    const current = await this.repository.findRefreshToken(hashToken(refreshToken));
    if (
      !current ||
      current.revokedAt ||
      current.expiresAt <= new Date() ||
      current.userId !== payload.sub ||
      !current.user.isActive
    ) {
      throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token is invalid");
    }

    const user = this.toAuthenticatedUser(current.user);
    const accessToken = this.signAccessToken(user);
    const nextRefreshToken = this.signRefreshToken(user.id);
    await this.repository.rotateRefreshToken(
      current.id,
      user.id,
      hashToken(nextRefreshToken),
      new Date(Date.now() + env.JWT_REFRESH_TTL_SECONDS * 1000),
    );

    return { accessToken, refreshToken: nextRefreshToken, user };
  }

  async logout(refreshToken?: string, userId?: string) {
    if (refreshToken) {
      await this.repository.revokeRefreshToken(hashToken(refreshToken));
    } else if (userId) {
      await this.repository.revokeAllRefreshTokens(userId);
    }
  }

  getRefreshCookieName() {
    return REFRESH_COOKIE;
  }
}
