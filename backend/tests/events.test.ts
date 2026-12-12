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
  });
});