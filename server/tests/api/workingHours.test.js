import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { resetDatabase, createUser, auth } from "../helpers.js";

let admin;

beforeEach(async () => {
  await resetDatabase();
  admin = await createUser({ role: "admin" });
});

describe("working hours", () => {
  it("returns all 7 days, with days that have no hours marked closed", async () => {
    const res = await request(app).get("/api/working-hours");

    expect(res.status).toBe(200);
    expect(res.body.workingHours).toHaveLength(7);
    expect(res.body.workingHours.every((day) => day.isOpen === false)).toBe(true);
  });

  it("lets an admin replace the week", async () => {
    const res = await request(app)
      .put("/api/working-hours")
      .set(auth(admin))
      .send({ days: [{ weekday: 1, start: "09:00", end: "18:00" }] });

    expect(res.status).toBe(200);
    expect(res.body.workingHours[0]).toMatchObject({ dayName: "Monday", isOpen: true, start: "09:00" });
    expect(res.body.workingHours[6]).toMatchObject({ dayName: "Sunday", isOpen: false });
  });

  it("rejects a closing time before the opening time and keeps the old hours", async () => {
    await request(app)
      .put("/api/working-hours")
      .set(auth(admin))
      .send({ days: [{ weekday: 1, start: "09:00", end: "18:00" }] });

    const bad = await request(app)
      .put("/api/working-hours")
      .set(auth(admin))
      .send({ days: [{ weekday: 1, start: "18:00", end: "09:00" }] });
    const after = await request(app).get("/api/working-hours");

    expect(bad.status).toBe(400);
    expect(after.body.workingHours[0].start).toBe("09:00");
  });

  it("does not let customers change the hours", async () => {
    const customer = await createUser();
    const res = await request(app).put("/api/working-hours").set(auth(customer)).send({ days: [] });

    expect(res.status).toBe(403);
  });
});
