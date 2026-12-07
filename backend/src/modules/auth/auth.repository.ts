import type { PrismaClient } from "../../generated/prisma/client.ts";

export class AuthRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: { roles: { include: { role: true } } },
    });
  }

  findUserById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { roles: { include: { role: true } } },
    });
  }

  async createUser(input: {
    email: string;
    passwordHash: string;
    displayName: string;
    roleName: "FARMER" | "BUYER" | "COOPERATIVE" | "COORDINATOR" | "TRANSPORT_OPERATOR" | "DRIVER" | "STORAGE_OPERATOR";
  }) {
    return this.prisma.user.create({
      data: {
        email: input.email,
        passwordHash: input.passwordHash,
        displayName: input.displayName,
        roles: {
          create: {
            role: {
              connectOrCreate: {
                where: { name: input.roleName },
                create: { name: input.roleName },
              },
            },
          },
        },
      },
      include: { roles: { include: { role: true } } },
    });
  }

  createRefreshToken(userId: string, tokenHash: string, expiresAt: Date) {
    return this.prisma.refreshToken.create({
      data: { userId, tokenHash, expiresAt },
    });
  }

  findRefreshToken(tokenHash: string) {
    return this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { roles: { include: { role: true } } } } },
    });
  }

  async rotateRefreshToken(
    currentTokenId: string,
    userId: string,
    nextTokenHash: string,
    expiresAt: Date,
  ) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.refreshToken.update({
        where: { id: currentTokenId },
        data: { revokedAt: new Date() },
      });

      return transaction.refreshToken.create({
        data: { userId, tokenHash: nextTokenHash, expiresAt },
      });
    });
  }

  revokeRefreshToken(tokenHash: string) {
    return this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  revokeAllRefreshTokens(userId: string) {
    return this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
