import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { DateTime } from "luxon";
import app from "../../src/app.js";
import pool from "../../src/db/index.js";
import { getAvailableSlots } from "../../src/availability/getAvailableSlots.js";
import { resetDatabase, createUser, createService, openEveryDay, futureDate, clinicTime } from "../helpers.js";

let service;
let customer;
const date = futureDate(3);

// Adds a booking directly in the database, using clinic-time clock times.
async function addBooking(start, end, status = "confirmed") {
  await pool.query(
    `INSERT INTO bookings (user_id, service_id, starts_at, ends_at, status)
     VALUES ($1, $2, $3, $4, $5)`,
    [customer.id, service.id, clinicTime(date, start), clinicTime(date, end), status],
  );
}

const getSlots = (serviceId, query) =>
  request(app).get(`/api/services/${serviceId}/slots`).query(query);

beforeEach(async () => {
  await resetDatabase();
  await openEveryDay("09:00", "18:00");
  service = await createService({ durationMinutes: 30 });
  customer = await createUser();
});

describe("GET /api/services/:id/slots", () => {
  it("returns every slot on an empty day", async () => {
    const res = await getSlots(service.id, { date });
    const times = res.body.slots.map((s) => s.time);

    expect(res.status).toBe(200);
    expect(times[0]).toBe("09:00");
    expect(times.at(-1)).toBe("17:30"); // 17:30 + 30 min = closing time
    expect(times).toHaveLength(35); // 09:00 to 17:30 every 15 minutes
  });

  it("converts clinic time (IST) to UTC correctly", async () => {
    const res = await getSlots(service.id, { date });

    expect(res.body.slots[0].startsAt).toBe(clinicTime(date, "09:00"));
    expect(res.body.slots[0].endsAt).toBe(clinicTime(date, "09:30"));
  });

  it("leaves out times that clash with a confirmed booking", async () => {
    await addBooking("10:00", "10:30");
    const times = (await getSlots(service.id, { date })).body.slots.map((s) => s.time);

    expect(times).toContain("09:30"); // ends exactly when the booking starts
    expect(times).not.toContain("09:45");
    expect(times).not.toContain("10:00");
    expect(times).not.toContain("10:15");
    expect(times).toContain("10:30"); // starts exactly when the booking ends
  });

  it("ignores cancelled bookings", async () => {
    await addBooking("10:00", "10:30", "cancelled");
    const times = (await getSlots(service.id, { date })).body.slots.map((s) => s.time);

    expect(times).toContain("10:00");
  });

  it("returns no slots on a closed day", async () => {
    await pool.query("DELETE FROM working_hours");
    const res = await getSlots(service.id, { date });

    expect(res.status).toBe(200);
    expect(res.body.slots).toEqual([]);
  });

  it("rejects past dates, far-future dates and invalid dates", async () => {
    const yesterday = DateTime.now().setZone("Asia/Kolkata").minus({ days: 1 }).toISODate();

    expect((await getSlots(service.id, { date: yesterday })).status).toBe(400);
    expect((await getSlots(service.id, { date: futureDate(400) })).status).toBe(400);
    expect((await getSlots(service.id, { date: "2026-02-30" })).status).toBe(400);
    expect((await getSlots(service.id, {})).status).toBe(400);
  });

  it("returns 404 for an inactive service", async () => {
    const inactive = await createService({ isActive: false });
    const res = await getSlots(inactive.id, { date });

    expect(res.status).toBe(404);
  });
});

describe("getAvailableSlots", () => {
  it("hides slots that have already started today", async () => {
    // Pretend it is 11:20 in the clinic on that date.
    const now = new Date(clinicTime(date, "11:20"));
    const slots = await getAvailableSlots({ duration_minutes: 30 }, date, now);

    expect(slots[0].time).toBe("11:30");
  });
});
