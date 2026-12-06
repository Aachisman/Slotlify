import "./loadTestEnv.js";
import { afterAll } from "vitest";

// Close the database pool after each test file, so the test process can exit.
afterAll(async () => {
  const { default: pool } = await import("../src/db/index.js");
  await pool.end();
});
