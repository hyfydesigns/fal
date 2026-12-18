// Applies every file in /migrations once, in name order. Runs before each build.
import { readdir, readFile } from "node:fs/promises";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("migrate: DATABASE_URL is not set, skipping (the site will show its built-in content).");
  process.exit(0);
}

const sql = postgres(url, { max: 1, onnotice: () => {} });
const dir = new URL("../migrations/", import.meta.url);
try {
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(727001)`;
    await tx`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz DEFAULT now())`;
    const done = new Set((await tx`SELECT name FROM schema_migrations`).map((r) => r.name));
    for (const name of (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort()) {
      if (done.has(name)) continue;
      await tx.unsafe(await readFile(new URL(name, dir), "utf8"));
      await tx`INSERT INTO schema_migrations (name) VALUES (${name})`;
      console.log(`migrate: applied ${name}`);
    }
  });
  console.log("migrate: up to date");
} finally {
  await sql.end();
}
