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
  const email = "organizer@example.com";
  const password = "AdminPassword123!";

  await UserModel.create({
    name: "Event Organizer",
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

async function registerAndLoginUser(): Promise<{ token: string; userId: string }> {
  const email = "buyer@example.com";
  const password = "UserPassword123!";

  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Ticket Buyer",
      email,
      password,
    })
    .expect(201);

  const loginRes = await request(app)
    .post("/api/auth/login")
    .send({ email, password })
    .expect(200);

  return {
    token: loginRes.body.token,
    userId: registerRes.body.id,
  };
}

describe("Bookings API", () => {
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

  describe("POST /api/bookings", () => {
    it("creates a confirmed booking for an authenticated user and decrements availableSeats", async () => {
      const adminToken = await createAdminAndGetToken();
      const { token: userToken, userId } = await registerAndLoginUser();

      const eventRes = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Indie Music Night",
          description: "Live acoustic performances",
          venue: "Deccan Gymkhana Amphitheatre, Pune",
          date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          price: 250,
          totalSeats: 50,
        })
        .expect(201);

      const eventId: string = eventRes.body.id;

      const bookingRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({
          eventId,
          quantity: 3,
        });

      expect(bookingRes.status).toBe(201);
      expect(bookingRes.body).toMatchObject({
        eventId,
        userId,
        quantity: 3,
        totalAmount: 750,
        status: "CONFIRMED",
      });
      expect(typeof bookingRes.body.id).toBe("string");

      const updatedEventRes = await request(app)
        .get(`/api/events/${eventId}`)
        .expect(200);

      expect(updatedEventRes.body.availableSeats).toBe(47);
    });
  });
  it("rejects overbooking and invalid quantities with 400 and missing events with 404", async () => {
      const adminToken = await createAdminAndGetToken();
      const { token: userToken } = await registerAndLoginUser();

      const eventRes = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Small Workshop",
          description: "Limited capacity hands-on lab",
          venue: "Kolhapur",
          date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
          price: 150,
          totalSeats: 2,
        })
        .expect(201);

      const eventId: string = eventRes.body.id;

      // Overbooking attempt -> 400
      const overbookRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId, quantity: 3 });

      expect(overbookRes.status).toBe(400);

      const eventAfterOverbook = await request(app)
        .get(`/api/events/${eventId}`)
        .expect(200);
      expect(eventAfterOverbook.body.availableSeats).toBe(2);

      // Invalid quantities / missing eventId -> 400
      const badPayloads = [
        { eventId, quantity: 0 },
        { eventId, quantity: -1 },
        { eventId, quantity: 1.5 },
        { eventId: "", quantity: 1 },
      ];

      for (const payload of badPayloads) {
        const badRes = await request(app)
          .post("/api/bookings")
          .set("Authorization", `Bearer ${userToken}`)
          .send(payload);
        expect(badRes.status).toBe(400);
      }

      // Missing / invalid eventId -> 404
      const missingRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: "507f1f77bcf86cd799439011", quantity: 1 });
      expect(missingRes.status).toBe(404);

      const invalidIdRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userToken}`)
        .send({ eventId: "not-a-valid-id", quantity: 1 });
      expect(invalidIdRes.status).toBe(404);
    });

    describe("GET /api/bookings/me", () => {
    it("rejects unauthenticated requests with 401 and returns only the current user's bookings", async () => {
      const unauthRes = await request(app).get("/api/bookings/me");
      expect(unauthRes.status).toBe(401);

      const adminToken = await createAdminAndGetToken();
      const { token: userAToken, userId: userAId } = await registerAndLoginUser();

      // Register and log in second user
      const userBEmail = "buyer2@example.com";
      const userBPassword = "User2Password123!";
      await request(app)
        .post("/api/auth/register")
        .send({ name: "Second Buyer", email: userBEmail, password: userBPassword })
        .expect(201);
      const userBLogin = await request(app)
        .post("/api/auth/login")
        .send({ email: userBEmail, password: userBPassword })
        .expect(200);
      const userBToken: string = userBLogin.body.token;

      const eventRes = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Cloud & DevOps Meetup",
          description: "Containers and CI/CD",
          venue: "Pune Tech Park",
          date: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
          price: 300,
          totalSeats: 40,
        })
        .expect(201);

      const eventId: string = eventRes.body.id;

      const bookingARes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId, quantity: 2 })
        .expect(201);

      await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userBToken}`)
        .send({ eventId, quantity: 1 })
        .expect(201);

      const meBookingsRes = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userAToken}`);

      expect(meBookingsRes.status).toBe(200);
      expect(Array.isArray(meBookingsRes.body)).toBe(true);
      expect(meBookingsRes.body).toHaveLength(1);
      expect(meBookingsRes.body[0]).toMatchObject({
        id: bookingARes.body.id,
        eventId,
        userId: userAId,
        quantity: 2,
        totalAmount: 600,
        status: "CONFIRMED",
      });
    });
  });
  describe("PATCH /api/bookings/:id/cancel", () => {
    it("cancels a confirmed booking, restores event availableSeats, and guards ownership and duplicate cancellation", async () => {
      const adminToken = await createAdminAndGetToken();
      const { token: userAToken } = await registerAndLoginUser();

      const userBEmail = "otherbuyer@example.com";
      const userBPassword = "OtherUserPassword123!";
      await request(app)
        .post("/api/auth/register")
        .send({ name: "Other Buyer", email: userBEmail, password: userBPassword })
        .expect(201);
      const userBLogin = await request(app)
        .post("/api/auth/login")
        .send({ email: userBEmail, password: userBPassword })
        .expect(200);
      const userBToken: string = userBLogin.body.token;

      const eventRes = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          title: "Design Systems Workshop",
          description: "Tokens and accessible UI",
          venue: "Kolhapur",
          date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
          price: 200,
          totalSeats: 20,
        })
        .expect(201);

      const eventId: string = eventRes.body.id;

      const bookingRes = await request(app)
        .post("/api/bookings")
        .set("Authorization", `Bearer ${userAToken}`)
        .send({ eventId, quantity: 4 })
        .expect(201);

      const bookingId: string = bookingRes.body.id;

      // Another user cannot cancel userA's booking -> 403
      const forbiddenCancelRes = await request(app)
        .patch(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userBToken}`);
      expect(forbiddenCancelRes.status).toBe(403);

      // Owner cancels booking -> 200 & seats restored
      const cancelRes = await request(app)
        .patch(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userAToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body).toMatchObject({
        id: bookingId,
        status: "CANCELLED",
        quantity: 4,
      });

      const eventAfterCancel = await request(app)
        .get(`/api/events/${eventId}`)
        .expect(200);
      expect(eventAfterCancel.body.availableSeats).toBe(20);

      // Cancelling again -> 400
      const duplicateCancelRes = await request(app)
        .patch(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userAToken}`);
      expect(duplicateCancelRes.status).toBe(400);
    });
  });
});