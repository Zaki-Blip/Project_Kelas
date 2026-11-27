import { PrismaMariaDb } from "@prisma/adapter-mariadb";

function wantsTls(searchParams: URLSearchParams, host: string): boolean {
  const mode =
    searchParams.get("ssl") ??
    searchParams.get("sslaccept") ??
    searchParams.get("sslmode") ??
    searchParams.get("ssl-mode");

  if (mode) {
    return (
      mode === "true" ||
      mode === "strict" ||
      mode === "required" ||
      mode === "verify-full"
    );
  }

  // TiDB Cloud rejects plaintext connections, so default to TLS even when the
  // connection string omits an explicit SSL parameter.
  return host.endsWith(".tidbcloud.com");
}

function resolveConnectionLimit(): number {
  const parsed = Number.parseInt(process.env.DATABASE_CONNECTION_LIMIT ?? "", 10);

  if (Number.isInteger(parsed) && parsed > 0 && parsed <= 20) {
    return parsed;
  }

  // TiDB Cloud works best with a small pool on serverless platforms.
  return 3;
}

function resolveHost(url: URL): string {
  const override = process.env.DATABASE_HOST_OVERRIDE?.trim();

  // Some hosts store DATABASE_URL as a write-only secret. This override makes
  // it possible to correct a stale hostname without rotating the password.
  return (override || url.hostname).replace(/^\[|\]$/g, "");
}

/**
 * Builds the Prisma MariaDB adapter from a single connection string.
 *
 * The MariaDB driver does not understand Prisma's `sslaccept` parameter, so
 * TLS-related query parameters are translated into the driver's `ssl` option.
 * Keep this helper free of `server-only` so the seed script can reuse it.
 */
export function createPrismaAdapter(databaseUrl: string): PrismaMariaDb {
  const url = new URL(databaseUrl);

  if (url.protocol !== "mysql:" && url.protocol !== "mariadb:") {
    throw new Error("DATABASE_URL must use the mysql:// or mariadb:// protocol.");
  }

  const database = decodeURIComponent(url.pathname.replace(/^\//, ""));
  if (!database) {
    throw new Error("DATABASE_URL must include a database name.");
  }

  const host = resolveHost(url);
  const port = url.port ? Number(url.port) : 3306;

  return new PrismaMariaDb({
    host,
    port,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    connectionLimit: resolveConnectionLimit(),
    // Hosted MySQL (TiDB Cloud) can be slower to accept a TLS connection than
    // the driver's 1s default, especially while a serverless cluster resumes.
    // Keep the pool small and let it shrink to zero so idle serverless
    // instances do not hold connections open.
    minimumIdle: 0,
    connectTimeout: 20_000,
    acquireTimeout: 30_000,
    idleTimeout: 240_000,
    // Prisma wraps connection failures in a generic P2039 error. Log the
    // underlying driver code (for example ENOTFOUND, ECONNREFUSED,
    // ER_ACCESS_DENIED_ERROR) so production logs are actionable. Never log the
    // URL or credentials.
    logger: {
      error: (error) => {
        const details = error as Error & {
          code?: string;
          errno?: number;
          sqlState?: string;
        };
        console.error(
          `[db] MariaDB error (host=${host}:${port}, code=${details.code ?? "unknown"}, errno=${details.errno ?? "unknown"}, sqlState=${details.sqlState ?? "unknown"})`,
        );
      },
    },
    ssl: wantsTls(url.searchParams, host)
      ? { rejectUnauthorized: true }
      : undefined,
  });
}
