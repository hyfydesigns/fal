import "server-only";
import postgres from "postgres";

const globals = globalThis as unknown as { falSql?: postgres.Sql };

export const hasDatabase = () => !!process.env.DATABASE_URL;

/** The shared connection pool, opened on first use. Kept small because each serverless instance has its own. */
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  return (globals.falSql ??= postgres(process.env.DATABASE_URL, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  }));
}
