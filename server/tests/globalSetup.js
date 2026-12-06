import "./loadTestEnv.js";
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

// Runs once before all tests: wipes the test database and rebuilds the tables
// from the migration files, so every test run starts from the same schema.
export default async function globalSetup() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  await client.query("DROP SCHEMA public CASCADE");
  await client.query("CREATE SCHEMA public");

  const dir = "src/db/migrations";
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    await client.query(await readFile(`${dir}/${file}`, "utf8"));
  }

  await client.end();
}
