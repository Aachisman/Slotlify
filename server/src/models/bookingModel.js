import pool from "../db/index.js";

// Confirmed bookings that overlap the period [from, to). Used for slot calculation.
// Cancelled bookings are left out, so their time counts as free.
export async function findConfirmedBookingsBetween(from, to) {
  const { rows } = await pool.query(
    `SELECT starts_at, ends_at
     FROM bookings
     WHERE status = 'confirmed'
       AND starts_at < $2
       AND ends_at > $1
     ORDER BY starts_at`,
    [from, to],
  );
  return rows;
}