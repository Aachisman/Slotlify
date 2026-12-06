import bcrypt from "bcryptjs";
import { DateTime } from "luxon";
import pool from "../src/db/index.js";
import { generateToken as signToken } from "../src/utils/token.js";

// Empties every table. Call it in beforeEach so tests don't affect each other.
export async function resetDatabase() {
  await pool.query("TRUNCATE bookings, services, working_hours, users RESTART IDENTITY CASCADE");
}

let phoneCounter = 0;

// Creates a user directly in the database and returns it with a ready-to-use token.
export async function createUser({ role = "customer", email, password = "secret123" } = {}) {
  phoneCounter += 1;
  const phone = `+9198${String(phoneCounter).padStart(8, "0")}`;
  const passwordHash = await bcrypt.hash(password, 4); // low cost = fast tests

  const { rows } = await pool.query(
    `INSERT INTO users (full_name, email, phone_number, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, role`,
    [`Test ${role}`, email ?? `${role}${phoneCounter}@test.com`, phone, passwordHash, role],
  );
  const user = rows[0];
  return { ...user, token: signToken(user) };
}

export async function createService({
  name = "General Consultation",
  durationMinutes = 15,
  price = 500,
  isActive = true,
} = {}) {
  const { rows } = await pool.query(
    `INSERT INTO services (name, duration_minutes, price, is_active)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [name, durationMinutes, price, isActive],
  );
  return rows[0];
}

// Opens the clinic 09:00–18:00 on every day of the week.
export async function openEveryDay(start = "09:00", end = "18:00") {
  for (let weekday = 1; weekday <= 7; weekday += 1) {
    await pool.query(
      "INSERT INTO working_hours (weekday, start_time, end_time) VALUES ($1, $2, $3)",
      [weekday, start, end],
    );
  }
}

// A date a few days from now (clinic time) as "YYYY-MM-DD".
// Always in the future, so "now" never hides any slots.
export function futureDate(daysAhead = 3) {
  return DateTime.now().setZone("Asia/Kolkata").plus({ days: daysAhead }).toISODate();
}

// The exact UTC moment of a clinic-time clock time on a date: ("2026-12-07", "09:00").
export function clinicTime(date, time) {
  return DateTime.fromISO(`${date}T${time}`, { zone: "Asia/Kolkata" }).toUTC().toISO();
}

export const auth = (user) => ({ Authorization: `Bearer ${user.token}` });
