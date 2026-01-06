import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query', 'error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// commands to add prisma to the project
// npx prisma generate
// npx prisma migrate dev
// npx prisma studio
// npx prisma db push
// npx prisma db pull
// npx prisma db seed
// npx prisma db reset
// npx prisma db reset --force
// npx prisma db reset --force
