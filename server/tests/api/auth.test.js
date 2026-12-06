import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../../src/app.js";
import pool from "../../src/db/index.js";
import { resetDatabase, createUser, auth } from "../helpers.js";

const newUser = {
  fullName: "Riya Sharma",
  email: "Riya@Gmail.com",
  phoneNumber: "+919812345678",
  password: "secret123",
};

beforeEach(resetDatabase);

describe("POST /api/auth/register", () => {
  it("creates a customer and returns a token", async () => {
    const res = await request(app).post("/api/auth/register").send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      fullName: "Riya Sharma",
      email: "riya@gmail.com", // saved in lowercase
      role: "customer",
    });
    expect(res.body.user).not.toHaveProperty("passwordHash");
  });

  it("stores a bcrypt hash, never the password", async () => {
    await request(app).post("/api/auth/register").send(newUser);
    const { rows } = await pool.query("SELECT password_hash FROM users");

    expect(rows[0].password_hash).toMatch(/^\$2[aby]\$/);
    expect(rows[0].password_hash).not.toContain("secret123");
  });

  it("rejects an email that is already registered, ignoring case", async () => {
    await request(app).post("/api/auth/register").send(newUser);
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...newUser, email: "riya@GMAIL.com", phoneNumber: "+919812345679" });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/email/i);
  });

  it("rejects a phone number that is already registered", async () => {
    await request(app).post("/api/auth/register").send(newUser);
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...newUser, email: "other@gmail.com" });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/phone/i);
  });

  it("rejects invalid input", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ fullName: "R", email: "not-an-email", phoneNumber: "98123", password: "123" });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/fullName/);
    expect(res.body.error).toMatch(/email/);
    expect(res.body.error).toMatch(/phoneNumber/);
    expect(res.body.error).toMatch(/password/);
  });

  it("never lets someone register as an admin", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...newUser, role: "admin" });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe("customer");
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send(newUser);
  });

  it("logs in with the right password, ignoring email case", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "RIYA@gmail.com", password: "secret123" });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it("gives the same error for a wrong password and an unknown email", async () => {
    const wrongPassword = await request(app)
      .post("/api/auth/login")
      .send({ email: "riya@gmail.com", password: "wrong-password" });
    const unknownEmail = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@gmail.com", password: "secret123" });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error).toBe(unknownEmail.body.error);
  });
});

describe("GET /api/auth/me", () => {
  it("returns the logged-in user", async () => {
    const user = await createUser();
    const res = await request(app).get("/api/auth/me").set(auth(user));

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it("rejects requests without a token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("rejects a fake token", async () => {
    const res = await request(app).get("/api/auth/me").set("Authorization", "Bearer abc.def.ghi");
    expect(res.status).toBe(401);
  });
});
