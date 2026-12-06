import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import { resetDatabase, createUser, createService, auth } from "../helpers.js";

let admin;
let customer;

beforeEach(async () => {
  await resetDatabase();
  admin = await createUser({ role: "admin" });
  customer = await createUser();
});

describe("GET /api/services", () => {
  it("lists only active services, with prices as numbers", async () => {
    await createService({ name: "General Consultation", price: 500 });
    await createService({ name: "Old Service", isActive: false });

    const res = await request(app).get("/api/services");

    expect(res.status).toBe(200);
    expect(res.body.services).toHaveLength(1);
    expect(res.body.services[0]).toMatchObject({ name: "General Consultation", price: 500 });
  });

  it("searches by name, ignoring case", async () => {
    await createService({ name: "General Consultation" });
    await createService({ name: "Full Body Health Checkup" });

    const res = await request(app).get("/api/services").query({ search: "CONSULT" });

    expect(res.body.services.map((s) => s.name)).toEqual(["General Consultation"]);
  });

  it("treats % in a search as a normal character", async () => {
    await createService({ name: "General Consultation" });
    const res = await request(app).get("/api/services").query({ search: "%" });

    expect(res.body.services).toEqual([]);
  });
});

describe("GET /api/services/:id", () => {
  it("returns 400 for an invalid id and 404 for an unknown one", async () => {
    const invalid = await request(app).get("/api/services/abc");
    const unknown = await request(app).get("/api/services/00000000-0000-4000-8000-000000000000");

    expect(invalid.status).toBe(400);
    expect(unknown.status).toBe(404);
  });

  it("hides inactive services from the public", async () => {
    const service = await createService({ isActive: false });
    const res = await request(app).get(`/api/services/${service.id}`);

    expect(res.status).toBe(404);
  });
});

describe("POST /api/services", () => {
  const body = { name: "ECG", durationMinutes: 20, price: 700 };

  it("lets an admin create a service", async () => {
    const res = await request(app).post("/api/services").set(auth(admin)).send(body);

    expect(res.status).toBe(201);
    expect(res.body.service).toMatchObject({ ...body, isActive: true });
  });

  it("requires a login", async () => {
    const res = await request(app).post("/api/services").send(body);
    expect(res.status).toBe(401);
  });

  it("does not let customers create services", async () => {
    const res = await request(app).post("/api/services").set(auth(customer)).send(body);
    expect(res.status).toBe(403);
  });

  it("rejects invalid values", async () => {
    const res = await request(app)
      .post("/api/services")
      .set(auth(admin))
      .send({ name: "E", durationMinutes: 2.5, price: 10.555 });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/name/);
    expect(res.body.error).toMatch(/durationMinutes/);
    expect(res.body.error).toMatch(/price/);
  });
});

describe("PATCH /api/services/:id", () => {
  it("changes only the fields that are sent", async () => {
    const service = await createService({ name: "General Consultation", price: 500 });
    const res = await request(app)
      .patch(`/api/services/${service.id}`)
      .set(auth(admin))
      .send({ price: 550 });

    expect(res.status).toBe(200);
    expect(res.body.service).toMatchObject({ name: "General Consultation", price: 550 });
  });

  it("can deactivate a service, which removes it from the public list", async () => {
    const service = await createService();
    await request(app).patch(`/api/services/${service.id}`).set(auth(admin)).send({ isActive: false });

    const publicList = await request(app).get("/api/services");
    const adminList = await request(app).get("/api/services/all").set(auth(admin));

    expect(publicList.body.services).toHaveLength(0);
    expect(adminList.body.services).toHaveLength(1);
  });

  it("does not let customers update services", async () => {
    const service = await createService();
    const res = await request(app)
      .patch(`/api/services/${service.id}`)
      .set(auth(customer))
      .send({ price: 1 });

    expect(res.status).toBe(403);
  });
});
