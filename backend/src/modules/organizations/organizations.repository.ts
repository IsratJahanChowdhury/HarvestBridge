import type { PrismaClient } from "../../generated/prisma/client.ts";

export class OrganizationsRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  create(name: string, type: "COOPERATIVE" | "TRANSPORT_OPERATOR" | "STORAGE_FACILITY" | "BUYER") {
    return this.prisma.organization.create({ data: { name, type } });
  }

  list() {
    return this.prisma.organization.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
  }

  addMembership(organizationId: string, userId: string) {
    return this.prisma.organizationMembership.upsert({
      where: { userId_organizationId: { userId, organizationId } },
      update: { status: "ACTIVE" },
      create: { organizationId, userId, status: "ACTIVE" },
    });
  }
}
