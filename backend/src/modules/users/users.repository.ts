import type { PrismaClient } from "../../generated/prisma/client.ts";

export class UsersRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  list(skip: number, take: number) {
    return this.prisma.user.findMany({
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: { roles: { include: { role: true } } },
    });
  }

  count() {
    return this.prisma.user.count();
  }

  setActive(userId: string, isActive: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      include: { roles: { include: { role: true } } },
    });
  }

  assignRole(userId: string, roleName: "ADMINISTRATOR" | "FARMER" | "BUYER" | "COOPERATIVE" | "COORDINATOR" | "TRANSPORT_OPERATOR" | "DRIVER" | "STORAGE_OPERATOR") {
    return this.prisma.$transaction(async (transaction) => {
      const role = await transaction.role.upsert({
        where: { name: roleName },
        update: {},
        create: { name: roleName },
      });
      await transaction.userRole.upsert({
        where: { userId_roleId: { userId, roleId: role.id } },
        update: {},
        create: { userId, roleId: role.id },
      });
      return role;
    });
  }

  revokeRole(userId: string, roleName: "ADMINISTRATOR" | "FARMER" | "BUYER" | "COOPERATIVE" | "COORDINATOR" | "TRANSPORT_OPERATOR" | "DRIVER" | "STORAGE_OPERATOR") {
    return this.prisma.userRole.deleteMany({
      where: {
        userId,
        role: { name: roleName },
      },
    });
  }
}
