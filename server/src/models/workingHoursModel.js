import pool from "../db/index.js";

export async function findWorkingHours() {
  const { rows } = await pool.query(
    "SELECT weekday, start_time, end_time FROM working_hours ORDER BY weekday",
  );
  return rows;
}

export async function replaceWorkingHours(days) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM working_hours");

    for (const day of days) {
      await client.query(
        "INSERT INTO working_hours (weekday, start_time, end_time) VALUES ($1, $2, $3)",
        [day.weekday, day.start, day.end],
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function findWorkingHoursForWeekday(weekday) {
  const { rows } = await pool.query(
    "SELECT start_time, end_time FROM working_hours WHERE weekday = $1",
    [weekday],
  );
  return rows[0] ?? null;
}