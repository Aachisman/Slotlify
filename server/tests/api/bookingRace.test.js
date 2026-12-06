import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import pool from "../../src/db/index.js";
import { resetDatabase, createUser, createService, openEveryDay, futureDate, clinicTime, auth } from "../helpers.js";

const date = futureDate(3);
const nineAm = clinicTime(date, "09:00");

// Simulates the race: check 1 (the free-slots list) is out of date and still
// shows 09:00 as free, even though someone booked it a moment ago.
// This forces the request through to check 2, the database rule.
vi.mock("../../src/availability/getAvailableSlots.js", () => ({
  getAvailableSlots: async () => [
    { time: "09:00", startsAt: nineAm, endsAt: clinicTime(date, "09:15") },
  ],
}));

let service;
let riya;
let arjun;

beforeEach(async () => {
  await resetDatabase();
  await openEveryDay();
  service = await createService({ durationMinutes: 15 });
  riya = await createUser();
  arjun = await createUser();
});

describe("POST /api/bookings when two patients race for one slot", () => {
  it("returns 409 when the database rejects an overlapping booking", async () => {
    // Riya's booking is saved first...
    await pool.query(
      "INSERT INTO bookings (user_id, service_id, starts_at, ends_at) VALUES ($1, $2, $3, $4)",
      [riya.id, service.id, nineAm, clinicTime(date, "09:15")],
    );

    // ...then Arjun's request arrives, having seen 09:00 as free.
    const res = await request(app)
      .post("/api/bookings")
      .set(auth(arjun))
      .send({ serviceId: service.id, startsAt: nineAm });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/just booked/);
  });
});
