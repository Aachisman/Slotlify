import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import pool from "../../src/db/index.js";
import { createBooking } from "../../src/models/bookingModel.js";
import {
  resetDatabase,
  createUser,
  createService,
  openEveryDay,
  futureDate,
  clinicTime,
  auth,
} from "../helpers.js";

let admin;
let riya;
let arjun;
let service;
const date = futureDate(3);
const nineAm = clinicTime(date, "09:00");

const book = (user, startsAt, extra = {}) =>
  request(app)
    .post("/api/bookings")
    .set(auth(user))
    .send({ serviceId: service.id, startsAt, ...extra });

beforeEach(async () => {
  await resetDatabase();
  await openEveryDay("09:00", "18:00");
  service = await createService({ durationMinutes: 15 });
  admin = await createUser({ role: "admin" });
  riya = await createUser();
  arjun = await createUser();
});

describe("POST /api/bookings", () => {
  it("books a free slot", async () => {
    const res = await book(riya, nineAm, { notes: "Fever since 2 days" });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      status: "confirmed",
      startsAt: nineAm,
      endsAt: clinicTime(date, "09:15"), // worked out by the server
      date,
      time: "09:00",
      notes: "Fever since 2 days",
    });
  });

  it("removes the booked time from the available slots", async () => {
    await book(riya, nineAm);
    const res = await request(app).get(`/api/services/${service.id}/slots`).query({ date });

    expect(res.body.slots.map((s) => s.time)).not.toContain("09:00");
  });

  it("rejects a slot that is already booked", async () => {
    await book(riya, nineAm);
    const res = await book(arjun, nineAm);

    expect(res.status).toBe(409);
  });

  it("recognises the same moment written in IST format", async () => {
    await book(riya, nineAm);
    const res = await book(arjun, `${date}T09:00:00+05:30`);

    expect(res.status).toBe(409);
  });

  it("rejects times off the 15-minute grid or outside working hours", async () => {
    expect((await book(riya, clinicTime(date, "09:20"))).status).toBe(409);
    expect((await book(riya, clinicTime(date, "20:00"))).status).toBe(409);
  });

  it("requires a login and valid data", async () => {
    const noLogin = await request(app)
      .post("/api/bookings")
      .send({ serviceId: service.id, startsAt: nineAm });
    const badData = await book(riya, "tomorrow morning");

    expect(noLogin.status).toBe(401);
    expect(badData.status).toBe(400);
  });

  it("allows only one booking when many patients click the same slot at once", async () => {
    const patients = [riya, arjun, await createUser(), await createUser(), await createUser()];

    const responses = await Promise.all(patients.map((patient) => book(patient, nineAm)));
    const statuses = responses.map((r) => r.status).sort();
    const { rows } = await pool.query(
      "SELECT COUNT(*)::int AS count FROM bookings WHERE status = 'confirmed'",
    );

    expect(statuses).toEqual([201, 409, 409, 409, 409]);
    expect(rows[0].count).toBe(1);
  });

  it("the database itself refuses overlapping bookings", async () => {
    // Skips the app's own check and inserts directly, all at the same moment.
    const attempts = Array.from({ length: 5 }, () =>
      createBooking({
        userId: riya.id,
        serviceId: service.id,
        startsAt: nineAm,
        endsAt: clinicTime(date, "09:15"),
        notes: "",
      }),
    );
    const results = await Promise.allSettled(attempts);

    const inserted = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(inserted).toHaveLength(1);
    expect(rejected.every((r) => ["23P01", "40P01"].includes(r.reason.code))).toBe(true);
  });
});

describe("GET /api/bookings/me and GET /api/bookings", () => {
  it("shows patients only their own bookings", async () => {
    await book(riya, nineAm);
    await book(arjun, clinicTime(date, "10:00"));

    const res = await request(app).get("/api/bookings/me").set(auth(riya));

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0].time).toBe("09:00");
    expect(res.body.bookings[0]).not.toHaveProperty("patient");
  });

  it("lets admins see all bookings with patient details", async () => {
    await book(riya, nineAm);
    await book(arjun, clinicTime(date, "10:00"));

    const res = await request(app).get("/api/bookings").set(auth(admin)).query({ date });

    expect(res.status).toBe(200);
    expect(res.body.bookings).toHaveLength(2);
    expect(res.body.bookings[0].patient).toHaveProperty("phoneNumber");
  });

  it("does not let customers see all bookings", async () => {
    const res = await request(app).get("/api/bookings").set(auth(riya));
    expect(res.status).toBe(403);
  });
});

describe("PATCH /api/bookings/:id/cancel", () => {
  it("lets a patient cancel their booking, which frees the slot", async () => {
    const { body } = await book(riya, nineAm);

    const cancel = await request(app)
      .patch(`/api/bookings/${body.booking.id}/cancel`)
      .set(auth(riya));
    const rebook = await book(arjun, nineAm);

    expect(cancel.status).toBe(200);
    expect(cancel.body.booking.status).toBe("cancelled");
    expect(rebook.status).toBe(201);
  });

  it("hides other patients' bookings (404)", async () => {
    const { body } = await book(riya, nineAm);
    const res = await request(app)
      .patch(`/api/bookings/${body.booking.id}/cancel`)
      .set(auth(arjun));

    expect(res.status).toBe(404);
  });

  it("lets an admin cancel any booking", async () => {
    const { body } = await book(riya, nineAm);
    const res = await request(app)
      .patch(`/api/bookings/${body.booking.id}/cancel`)
      .set(auth(admin));

    expect(res.status).toBe(200);
  });

  it("refuses to cancel twice", async () => {
    const { body } = await book(riya, nineAm);
    const url = `/api/bookings/${body.booking.id}/cancel`;
    await request(app).patch(url).set(auth(riya));
    const again = await request(app).patch(url).set(auth(riya));

    expect(again.status).toBe(409);
  });

  it("refuses to cancel a past appointment", async () => {
    const { rows } = await pool.query(
      `INSERT INTO bookings (user_id, service_id, starts_at, ends_at)
       VALUES ($1, $2, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days' + INTERVAL '15 minutes')
       RETURNING id`,
      [riya.id, service.id],
    );
    const res = await request(app).patch(`/api/bookings/${rows[0].id}/cancel`).set(auth(riya));

    expect(res.status).toBe(409);
  });
});
