import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app";
import { UserModel } from "../src/modules/auth/user.model";
import {
  connectTestDb,
  disconnectTestDb,
  resetTestDb,
} from "./helpers/db";

describe("Auth API", () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  beforeEach(async () => {
    await resetTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  describe("POST /api/auth/register", () => {
    it("registers a new user with valid name, email, and password and returns a 201 response without exposing the password hash", async () => {
      const payload = {
        name: "Aarav Kulkarni",
        email: "aarav.kulkarni@example.com",
        password: "StrongPassword123!",
      };

      const response = await request(app).post("/api/auth/register").send(payload);

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        name: "Aarav Kulkarni",
        email: "aarav.kulkarni@example.com",
        role: "USER",
      });
      expect(response.body.id ?? response.body._id).toBeDefined();
      expect(response.body).not.toHaveProperty("passwordHash");
      expect(response.body).not.toHaveProperty("password");
    });

    it("normalizes email casing/whitespace and rejects duplicate email registration with a 409 conflict", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({
          name: "Aarav Kulkarni",
          email: "aarav.kulkarni@example.com",
          password: "StrongPassword123!",
        })
        .expect(201);

      const duplicateResponse = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Another Aarav",
          email: "  AARAV.Kulkarni@Example.COM  ",
          password: "AnotherPassword123!",
        });

      expect(duplicateResponse.status).toBe(409);
    });

    it("rejects registration with missing or invalid fields with a 400 error", async () => {
      const invalidPayloads = [
        { name: "", email: "valid@example.com", password: "StrongPassword123!" },
        { name: "Aarav Kulkarni", email: "not-an-email", password: "StrongPassword123!" },
        { name: "Aarav Kulkarni", email: "valid@example.com", password: "123" },
        { email: "valid@example.com", password: "StrongPassword123!" },
      ];

      for (const payload of invalidPayloads) {
        const response = await request(app).post("/api/auth/register").send(payload);
        expect(response.status).toBe(400);
      }
    });

    it("hashes the user password before persisting rather than storing plaintext", async () => {
      const plainPassword = "StrongPassword123!";

      await request(app)
        .post("/api/auth/register")
        .send({
          name: "Aarav Kulkarni",
          email: "aarav.kulkarni@example.com",
          password: plainPassword,
        })
        .expect(201);

      const savedUser = await UserModel.findOne({
        email: "aarav.kulkarni@example.com",
      }).exec();

      expect(savedUser).not.toBeNull();
      expect(savedUser!.passwordHash).toBeDefined();
      expect(savedUser!.passwordHash).not.toBe(plainPassword);
      expect(savedUser!.passwordHash).not.toContain(plainPassword);
      expect(savedUser!.passwordHash.split(":")).toHaveLength(2);
    });
  });

  describe("POST /api/auth/login", () => {
    it("logs in an existing user with valid email and password and returns a JWT token", async () => {
      const email = "aarav.kulkarni@example.com";
      const password = "StrongPassword123!";

      await request(app)
        .post("/api/auth/register")
        .send({
          name: "Aarav Kulkarni",
          email,
          password,
        })
        .expect(201);

      const response = await request(app).post("/api/auth/login").send({
        email,
        password,
      });

      expect(response.status).toBe(200);
      expect(typeof response.body.token).toBe("string");
      expect(response.body.token.split(".")).toHaveLength(3);
    });

    it("rejects login with an unregistered email with a 401 error", async () => {
      const response = await request(app).post("/api/auth/login").send({
        email: "nonexistent.user@example.com",
        password: "StrongPassword123!",
      });

      expect(response.status).toBe(401);
    });
  });

  it("rejects login with an incorrect password with a 401 error", async () => {
    const email = "aarav.kulkarni@example.com";

    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Aarav Kulkarni",
        email,
        password: "StrongPassword123!",
      })
      .expect(201);

    const response = await request(app).post("/api/auth/login").send({
      email,
      password: "WrongPassword123!",
    });

    expect(response.status).toBe(401);
  });

  it("rejects login with missing or empty email or password with a 400 error", async () => {
    const invalidLoginPayloads = [
      { password: "StrongPassword123!" },
      { email: "", password: "StrongPassword123!" },
      { email: "   ", password: "StrongPassword123!" },
      { email: "aarav.kulkarni@example.com" },
      { email: "aarav.kulkarni@example.com", password: "" },
    ];

    for (const payload of invalidLoginPayloads) {
      const response = await request(app).post("/api/auth/login").send(payload);
      expect(response.status).toBe(400);
    }
  });
});