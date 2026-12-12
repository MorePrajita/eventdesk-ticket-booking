import { randomBytes, scryptSync } from "crypto";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../src/app";
import { UserModel } from "../src/modules/auth/user.model";

function hashTestPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

async function createAdminAndGetToken(): Promise<string> {
  const email = "admin@example.com";
  const password = "AdminPassword123!";

  await UserModel.create({
    name: "System Admin",
    email,
    passwordHash: hashTestPassword(password),
    role: "ADMIN",
  });

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);

  return loginRes.body.token;
}

async function createUserAndGetToken(): Promise<string> {
  const email = "attendee@example.com";
  const password = "UserPassword123!";

  await request(app)
    .post("/api/auth/register")
    .send({ name: "Regular Attendee", email, password })
    .expect(201);

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);

  return loginRes.body.token;
}

describe("Events API", () => {
  beforeAll(async () => {
    const workerId = process.env.VITEST_WORKER_ID ?? "1";
    const mongoUri =
      process.env.MONGO_URI ??
      `mongodb://127.0.0.1:27017/event_ticket_booking_test_${workerId}`;

    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(mongoUri);
    }
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("POST /api/events", () => {
    it("allows an authenticated ADMIN user to create a new event and returns 201", async () => {
      const adminToken = await createAdminAndGetToken();
      const eventDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Pune Tech Summit 2026",
          description: "Full-day software engineering conference",
          venue: "Balewadi High Street Auditorium, Pune",
          date: eventDate,
          price: 499,
          totalSeats: 120,
        });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        title: "Pune Tech Summit 2026",
        description: "Full-day software engineering conference",
        venue: "Balewadi High Street Auditorium, Pune",
        price: 499,
        totalSeats: 120,
        availableSeats: 120,
      });
      expect(typeof response.body.id).toBe("string");
    });
    it("forbids a regular USER from creating an event with 403", async () => {
      const userToken = await createUserAndGetToken();

      const response = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          title: "Unauthorized Event",
          description: "Should be blocked",
          venue: "Pune",
          date: new Date(Date.now() + 86400000).toISOString(),
          price: 100,
          totalSeats: 50,
        });

      expect(response.status).toBe(403);
    });

    it("rejects invalid event payloads with a 400 error", async () => {
      const adminToken = await createAdminAndGetToken();
      const validDate = new Date(Date.now() + 86400000).toISOString();

      const invalidPayloads = [
        { description: "Desc", venue: "Pune", date: validDate, price: 100, totalSeats: 50 },
        { title: "Event", description: "Desc", venue: "", date: validDate, price: 100, totalSeats: 50 },
        { title: "Event", description: "Desc", venue: "Pune", date: "not-a-date", price: 100, totalSeats: 50 },
        { title: "Event", description: "Desc", venue: "Pune", date: validDate, price: -10, totalSeats: 50 },
        { title: "Event", description: "Desc", venue: "Pune", date: validDate, price: 100, totalSeats: 0 },
      ];

      for (const payload of invalidPayloads) {
        const res = await request(app)
          .post("/api/events")
          .set("Authorization", `Bearer ${adminToken}`)
          .send(payload);

        expect(res.status).toBe(400);
      }
    });
  });
  describe("GET /api/events", () => {
    it("returns all created events with a 200 status", async () => {
      const adminToken = await createAdminAndGetToken();
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "React & TypeScript Workshop",
          description: "Hands-on session",
          venue: "Kolhapur Tech Hub",
          date: futureDate,
          price: 299,
          totalSeats: 60,
        })
        .expect(201);

      const response = await request(app).get("/api/events");

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0]).toMatchObject({
        title: "React & TypeScript Workshop",
        venue: "Kolhapur Tech Hub",
        price: 299,
        totalSeats: 60,
        availableSeats: 60,
      });
    });
  });

  describe("GET /api/events/:id", () => {
    it("returns a single event by ID with 200 and returns 404 for unknown or invalid IDs", async () => {
      const adminToken = await createAdminAndGetToken();
      const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Backend Architecture Talk",
          description: "TDD and clean layered APIs",
          venue: "Pune IT Park",
          date: futureDate,
          price: 0,
          totalSeats: 80,
        })
        .expect(201);

      const okRes = await request(app).get(`/api/events/${created.body.id}`);
      expect(okRes.status).toBe(200);
      expect(okRes.body).toMatchObject({
        id: created.body.id,
        title: "Backend Architecture Talk",
        price: 0,
      });

      const missingRes = await request(app).get(
        "/api/events/507f1f77bcf86cd799439011"
      );
      expect(missingRes.status).toBe(404);

      const invalidIdRes = await request(app).get("/api/events/not-a-valid-id");
      expect(invalidIdRes.status).toBe(404);
    });
  });
});