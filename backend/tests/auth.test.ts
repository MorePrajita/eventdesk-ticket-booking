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

    it("ignores client-supplied admin role during registration and assigns USER role", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Privilege Escalation Attempt",
        email: "attacker@example.com",
        password: "StrongPassword123!",
        role: "ADMIN",
      });

    expect(response.status).toBe(201);
    expect(response.body.role).toBe("USER");

    const savedUser = await UserModel.findOne({
      email: "attacker@example.com",
    }).exec();
    expect(savedUser?.role).toBe("USER");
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

  describe("JWT Authentication (GET /api/auth/me)", () => {
    it("allows access with a valid Bearer token and returns the authenticated user payload", async () => {
      const email = "aarav.kulkarni@example.com";
      const password = "StrongPassword123!";

      const registerRes = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Aarav Kulkarni",
          email,
          password,
        })
        .expect(201);

      const loginRes = await request(app)
        .post("/api/auth/login")
        .send({
          email,
          password,
        })
        .expect(200);

      const meRes = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${loginRes.body.token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body).toMatchObject({
        id: registerRes.body.id,
        email,
        role: "USER",
      });
    });

    it("rejects requests with an invalid, malformed, or tampered Bearer token with a 401 error", async () => {
    const registerRes = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Aarav Kulkarni",
        email: "aarav.kulkarni@example.com",
        password: "StrongPassword123!",
      })
      .expect(201);

    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({
        email: registerRes.body.email,
        password: "StrongPassword123!",
      })
      .expect(200);

    const validToken: string = loginRes.body.token;
    const [header, payload, signature] = validToken.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({
        ...JSON.parse(Buffer.from(payload, "base64url").toString("utf8")),
        role: "ADMIN",
      }),
      "utf8"
    ).toString("base64url");
    const tamperedToken = `${header}.${tamperedPayload}.${signature}`;

    const badTokens = [
      "not-a-jwt",
      "only.two-parts",
      tamperedToken,
      `${header}.${payload}.invalidsignature`,
    ];

    for (const token of badTokens) {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(401);
    }

    const emptyBearerRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer   ");
    expect(emptyBearerRes.status).toBe(401);
  });
  it("rejects requests with an expired Bearer token with a 401 error", async () => {
    const { createHmac } = await import("crypto");
    const secret = process.env.JWT_SECRET ?? "dev-secret";
    const encode = (obj: Record<string, unknown>) =>
      Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");

    const nowSeconds = Math.floor(Date.now() / 1000);
    const unsignedToken = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
      sub: "507f1f77bcf86cd799439011",
      email: "aarav.kulkarni@example.com",
      role: "USER",
      iat: nowSeconds - 120,
      exp: nowSeconds - 60,
    })}`;
    const signature = createHmac("sha256", secret)
      .update(unsignedToken)
      .digest("base64url");
    const expiredToken = `${unsignedToken}.${signature}`;

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
  });
  });
});