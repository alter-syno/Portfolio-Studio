import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  portfolioPrisma?: PrismaClient;
};

export class PrismaClientSingleton {
  public static getInstance(): PrismaClient {
    if (!globalForPrisma.portfolioPrisma) {
      globalForPrisma.portfolioPrisma = new PrismaClient({
        log:
          process.env.NODE_ENV === "development"
            ? ["error", "warn"]
            : ["error"],
      });
    }
    return globalForPrisma.portfolioPrisma;
  }
}

export const prisma = PrismaClientSingleton.getInstance();
