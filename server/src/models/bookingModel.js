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

// Every booking query returns the booking plus its service and patient details.
const BOOKING_SELECT = `
  SELECT b.id, b.status, b.starts_at, b.ends_at, b.notes, b.created_at, b.user_id,
         s.id AS service_id, s.name AS service_name,
         s.duration_minutes AS service_duration, s.price AS service_price,
         u.full_name AS user_name, u.email AS user_email, u.phone_number AS user_phone
  FROM bookings b
  JOIN services s ON s.id = b.service_id
  JOIN users u ON u.id = b.user_id
`;

export async function createBooking({ userId, serviceId, startsAt, endsAt, notes }) {
  const { rows } = await pool.query(
    `INSERT INTO bookings (user_id, service_id, starts_at, ends_at, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [userId, serviceId, startsAt, endsAt, notes],
  );
  return findBookingById(rows[0].id);
}

export async function findBookingById(id) {
  const { rows } = await pool.query(`${BOOKING_SELECT} WHERE b.id = $1`, [id]);
  return rows[0] ?? null;
}

// Newest first. The frontend splits them into upcoming and past.
export async function findBookingsByUser(userId) {
  const { rows } = await pool.query(
    `${BOOKING_SELECT} WHERE b.user_id = $1 ORDER BY b.starts_at DESC`,
    [userId],
  );
  return rows;
}

// Admin list. from/to (a day) and status are optional filters;
// "$1::timestamptz IS NULL OR ..." means "skip this filter when no value was sent".
export async function findAllBookings({ from = null, to = null, status = null }) {
  const { rows } = await pool.query(
    `${BOOKING_SELECT}
     WHERE ($1::timestamptz IS NULL OR b.starts_at >= $1)
       AND ($2::timestamptz IS NULL OR b.starts_at < $2)
       AND ($3::booking_status IS NULL OR b.status = $3)
     ORDER BY b.starts_at`,
    [from, to, status],
  );
  return rows;
}

export async function cancelBooking(id) {
  await pool.query("UPDATE bookings SET status = 'cancelled' WHERE id = $1", [id]);
  return findBookingById(id);
}