import pool from '../db/index.js';

export async function gethealth(req, res) {
  await pool.query("SELECT 1");
  res.json({
    status: "ok",
    database: "connected",
    // The Git commit this server was built from. Render sets RENDER_GIT_COMMIT;
    // locally it doesn't exist, so it shows "local".
    version: process.env.RENDER_GIT_COMMIT ?? "local",
  });
}