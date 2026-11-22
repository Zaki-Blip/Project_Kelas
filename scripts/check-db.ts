import { createPrismaAdapter } from "../src/lib/prisma-adapter";
import { PrismaClient } from "../src/generated/prisma/client";

function sanitizedTarget(url: string): string {
  try {
    const parsed = new URL(url);
    const ssl =
      parsed.searchParams.get("sslaccept") ??
      parsed.searchParams.get("ssl-mode") ??
      parsed.searchParams.get("sslmode") ??
      parsed.searchParams.get("ssl") ??
      "none";

    return `${parsed.host}${parsed.pathname} (ssl=${ssl})`;
  } catch {
    return "invalid DATABASE_URL";
  }
}

async function main() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.error("DATABASE_URL is not set.");
    process.exitCode = 1;
    return;
  }

  console.log("Target:", sanitizedTarget(url));

  const adapter = createPrismaAdapter(url);
  const prisma = new PrismaClient({ adapter });
  const started = Date.now();

  try {
    const rows = await prisma.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
    console.log("DB OK", Date.now() - started, rows);
  } catch (error) {
    const err = error as {
      name?: string;
      code?: string;
      message?: string;
      meta?: unknown;
    };

    console.error("DB FAIL", Date.now() - started, {
      name: err.name,
      code: err.code,
      message: err.message,
      meta: err.meta,
    });
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void main();
