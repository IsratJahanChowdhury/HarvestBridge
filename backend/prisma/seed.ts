import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://USER:PASSWORD@localhost:5432/harvestbridge?schema=public";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const roles = [
  "ADMINISTRATOR",
  "FARMER",
  "BUYER",
  "COOPERATIVE",
  "COORDINATOR",
  "TRANSPORT_OPERATOR",
  "DRIVER",
  "STORAGE_OPERATOR",
] as const;

for (const name of roles) {
  await prisma.role.upsert({
    where: { name },
    update: {},
    create: { name },
  });
}

await prisma.$disconnect();
