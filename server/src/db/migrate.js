// Runs every .sql file in src/db/migrations that hasn't been run yet, in name order,
// and records each one in a "schema_migrations" table so it never runs twice.
//
// Usage:  npm run migrate   (uses DATABASE_URL)
import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const migrationsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "migrations");

async function migrate() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
  }

  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    // 1. The table that remembers which files have already been run.
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name       TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const { rows } = await client.query("SELECT name FROM schema_migrations");
    const alreadyRun = new Set(rows.map((row) => row.name));

    // 2. All .sql files, sorted by name: 001_..., 002_..., ...
    const files = (await readdir(migrationsDir)).filter((f) => f.endsWith(".sql")).sort();

    let count = 0;
    for (const file of files) {
      if (alreadyRun.has(file)) continue;

      const sql = await readFile(path.join(migrationsDir, file), "utf8");

      // 3. Run the file and record it together: if anything fails, neither happens.
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        throw new Error(`Migration ${file} failed: ${err.message}`, { cause: err });
      }

      console.log(`Applied ${file}`);
      count += 1;
    }

    console.log(count === 0 ? "Database is up to date" : `${count} migration(s) applied`);
  } finally {
    await client.end();
  }
}

migrate().catch((err) => {
  console.error(err.message);
  process.exit(1);
});