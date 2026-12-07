import type { RoleName } from "../../generated/prisma/client.ts";

export interface AuthenticatedUser {
  id: string;
  email: string;
  displayName: string;
  roles: RoleName[];
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: RoleName[];
  type: "access";
}

export interface RefreshTokenPayload {
  sub: string;
  type: "refresh";
  jti: string;
}
