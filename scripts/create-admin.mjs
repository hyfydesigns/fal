// Creates an admin, or resets the password of an existing one.
// Reads ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD from the environment or .env.local.
import { randomBytes, scryptSync } from "node:crypto";
import postgres from "postgres";

const { DATABASE_URL, ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } = process.env;
if (!DATABASE_URL || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD first.");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

// Same format as lib/password.ts.
const salt = randomBytes(16);
const hash = `${salt.toString("hex")}:${scryptSync(ADMIN_PASSWORD, salt, 64).toString("hex")}`;
const email = ADMIN_EMAIL.trim().toLowerCase();

const sql = postgres(DATABASE_URL, { max: 1 });
try {
  await sql`
    INSERT INTO admin_users (email, name, password_hash) VALUES (${email}, ${ADMIN_NAME || "Admin"}, ${hash})
    ON CONFLICT (email) DO UPDATE
      SET password_hash = EXCLUDED.password_hash, session_version = admin_users.session_version + 1`;
  console.log(`Admin ready: ${email}`);
} finally {
  await sql.end();
}
