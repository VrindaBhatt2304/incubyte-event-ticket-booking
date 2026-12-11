import "dotenv/config";
import mongoose from "mongoose";
import request from "supertest";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import {
  beforeAll,
  afterAll,
  beforeEach,
  describe,
  it,
  expect,
  jest,
} from "@jest/globals";
import app from "../src/app.js";
import User from "../src/models/User.js";
import Event from "../src/models/Event.js";
import Booking from "../src/models/Booking.js";
import { bookTickets } from "../src/services/bookingService.js";

let repl, adminToken, userToken, otherToken, eventId;
const future = () => new Date(Date.now() + 86400000 * 5).toISOString();
const sample = () => ({
  code: "EVT-100",
  name: "Jazz Night",
  venue: "City Hall",
  category: "concert",
  date: future(),
  price: 250,
  seatsAvailable: 3,
});
const auth = (t) => ({ Authorization: `Bearer ${t}` });

beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret-for-integration";
  repl = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(repl.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await repl?.stop();
});

beforeEach(async () => {
  await Promise.all([
    Booking.deleteMany({}),
    Event.deleteMany({}),
    User.deleteMany({}),
  ]);
  const register = async (name, email) => {
    const r = await request(app)
      .post("/api/auth/register")
      .send({ name, email, password: "password123" });
    expect(r.status).toBe(201);
    return r.body.token;
  };

  userToken = await register("Alice", "alice@example.com");
  otherToken = await register("Bob", "bob@example.com");
  adminToken = await register("Admin", "admin@example.com");
  await User.updateOne(
    { email: "admin@example.com" },
    { $set: { role: "admin" } },
  );
  const r = await request(app)
    .post("/api/events")
    .set(auth(adminToken))
    .send(sample());
  expect(r.status).toBe(201);
  eventId = r.body.event._id;
});

describe("auth and events", () => {
  it("allows admin to update an event", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set(auth(adminToken))
      .send({ name: "Updated Jazz Night" });

    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe("Updated Jazz Night");

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent.name).toBe("Updated Jazz Night");
  });

  it("rejects event updates from non-admin users", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set(auth(userToken))
      .send({ name: "Unauthorized Change" });

    expect(response.status).toBe(403);

    const event = await Event.findById(eventId);
    expect(event.name).toBe("Jazz Night");
  });

  it("rejects updates to a nonexistent event", async () => {
    const nonexistentId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .put(`/api/events/${nonexistentId}`)
      .set(auth(adminToken))
      .send({ name: "Updated Event" });

    expect(response.status).toBe(404);
  });

  it("allows admin to delete an event", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set(auth(adminToken));

    expect(response.status).toBe(200);

    const deletedEvent = await Event.findById(eventId);
    expect(deletedEvent).toBeNull();
  });

  it("prevents non-admin users from deleting events", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set(auth(userToken));

    expect(response.status).toBe(403);

    const event = await Event.findById(eventId);
    expect(event).not.toBeNull();
  });

  it("rejects deletion of a nonexistent event", async () => {
    const nonexistentId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .delete(`/api/events/${nonexistentId}`)
      .set(auth(adminToken));

    expect(response.status).toBe(404);
  });

  it("rejects duplicate event codes during update", async () => {
    // Create a second event with a different code.
    const secondEvent = await request(app)
      .post("/api/events")
      .set(auth(adminToken))
      .send({
        ...sample(),
        code: "EVT-200",
        name: "Rock Night",
      });

    expect(secondEvent.status).toBe(201);

    // Try changing the second event's code to EVT-100.
    const response = await request(app)
      .put(`/api/events/${secondEvent.body.event._id}`)
      .set(auth(adminToken))
      .send({ code: "EVT-100" });

    // Duplicate event codes must be rejected.
    expect(response.status).toBe(409);

    // The original event code must remain unchanged.
    const unchangedEvent = await Event.findById(secondEvent.body.event._id);

    expect(unchangedEvent.code).toBe("EVT-200");
  });

  it("rejects invalid event IDs during update", async () => {
    const response = await request(app)
      .put("/api/events/invalid-id")
      .set(auth(adminToken))
      .send({ name: "Updated Event" });

    expect(response.status).toBe(400);
  });

  it("filters events by venue, category, date and price range", async () => {
    const startDate = new Date(Date.now() + 86400000).toISOString();

    const endDate = new Date(Date.now() + 86400000 * 10).toISOString();

    const response = await request(app)
      .get("/api/events/search")
      .query({
        venue: "City Hall",
        category: "concert",
        startDate,
        endDate,
        minPrice: 200,
        maxPrice: 300,
      })
      .set(auth(userToken));

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].code).toBe("EVT-100");
  });

  it.each([
    { startDate: "invalid-date" },
    { endDate: "invalid-date" },
    { minPrice: -100 },
    { maxPrice: "abc" },
  ])("rejects invalid search filters: %j", async (filters) => {
    const response = await request(app)
      .get("/api/events/search")
      .query(filters)
      .set(auth(userToken));

    expect(response.status).toBe(400);
  });

  it("rejects a reversed price range", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ minPrice: 1000, maxPrice: 100 })
      .set(auth(userToken));

    expect(response.status).toBe(400);
  });

  it("rejects a reversed date range", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        startDate: "2027-05-20",
        endDate: "2027-05-10",
      })
      .set(auth(userToken));

    expect(response.status).toBe(400);
  });

  it("prevents role escalation during registration", async () => {
    const r = await request(app).post("/api/auth/register").send({
      name: "Mallory",
      email: "m@example.com",
      password: "password123",
      role: "admin",
    });
    expect(r.status).toBe(400);
  });
  it("logs in with correct password and rejects wrong password", async () => {
    expect(
      (
        await request(app)
          .post("/api/auth/login")
          .send({ email: "alice@example.com", password: "password123" })
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .post("/api/auth/login")
          .send({ email: "alice@example.com", password: "wrong" })
      ).status,
    ).toBe(401);
  });
  it("blocks non-admin event creation", async () => {
    expect(
      (
        await request(app)
          .post("/api/events")
          .set(auth(userToken))
          .send({ ...sample(), code: "EVT-101" })
      ).status,
    ).toBe(403);
  });
  it("rejects duplicate event codes", async () => {
    expect(
      (
        await request(app)
          .post("/api/events")
          .set(auth(adminToken))
          .send(sample())
      ).status,
    ).toBe(409);
  });
  it("filters upcoming events", async () => {
    const r = await request(app)
      .get("/api/events/search?name=Jazz&minPrice=200")
      .set(auth(userToken));
    expect(r.status).toBe(200);
    expect(r.body.events).toHaveLength(1);
  });
  it("allows admin to add seats", async () => {
    const r = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set(auth(adminToken))
      .send({ seats: 4 });
    expect(r.status).toBe(200);
    expect(r.body.event.seatsAvailable).toBe(7);
  });
});
describe("bookings", () => {
  it("books tickets and preserves price snapshot", async () => {
    const r = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set(auth(userToken))
      .send({ tickets: 2 });
    expect(r.status).toBe(201);
    expect(r.body.booking.totalPrice).toBe(500);
    expect((await Event.findById(eventId)).seatsAvailable).toBe(1);
    expect(
      (
        await request(app)
          .get("/api/bookings/me")
          .set(auth(userToken))
          .then((r) => r.body.bookings)
      ).length,
    ).toBe(1);
  });
  it.each([0, -1, 1.5, 4])(
    "rejects invalid ticket count %s without changing seats",
    async (tickets) => {
      const r = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set(auth(userToken))
        .send({ tickets });
      expect([400, 409]).toContain(r.status);
      expect((await Event.findById(eventId)).seatsAvailable).toBe(3);
    },
  );
  it("prevents booking a past event", async () => {
    await Event.findByIdAndUpdate(eventId, {
      date: new Date(Date.now() - 1000),
    });
    expect(
      (
        await request(app)
          .post(`/api/events/${eventId}/book`)
          .set(auth(userToken))
          .send({ tickets: 1 })
      ).status,
    ).toBe(400);
  });
  it("prevents overselling under concurrent requests", async () => {
    await Event.findByIdAndUpdate(eventId, { seatsAvailable: 1 });
    const results = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set(auth(userToken))
        .send({ tickets: 1 }),
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set(auth(otherToken))
        .send({ tickets: 1 }),
    ]);
    expect(results.filter((r) => r.status === 201)).toHaveLength(1);
    expect((await Event.findById(eventId)).seatsAvailable).toBe(0);
  });
  it("cancels only once and restores seats", async () => {
    const booked = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set(auth(userToken))
      .send({ tickets: 2 });
    const id = booked.body.booking._id;
    expect(
      (
        await request(app)
          .post(`/api/bookings/${id}/cancel`)
          .set(auth(otherToken))
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .post(`/api/bookings/${id}/cancel`)
          .set(auth(userToken))
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .post(`/api/bookings/${id}/cancel`)
          .set(auth(userToken))
      ).status,
    ).toBe(409);
    expect((await Event.findById(eventId)).seatsAvailable).toBe(3);
  });
  it("does not cancel after event start", async () => {
    const booked = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set(auth(userToken))
      .send({ tickets: 1 });
    await Event.findByIdAndUpdate(eventId, {
      date: new Date(Date.now() - 1000),
    });
    expect(
      (
        await request(app)
          .post(`/api/bookings/${booked.body.booking._id}/cancel`)
          .set(auth(userToken))
      ).status,
    ).toBe(400);
  });
});

describe("Public event access and authentication", () => {
  it("allows guests to browse upcoming events", async () => {
    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].code).toBe("EVT-100");
  });

  it("allows guests to search upcoming events", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "Jazz" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  it("rejects event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send({
        ...sample(),
        code: "EVT-200",
      });

    expect(response.status).toBe(401);
  });

  it("rejects booking without authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .send({ tickets: 1 });

    expect(response.status).toBe(401);

    const event = await Event.findById(eventId);
    expect(event.seatsAvailable).toBe(3);
  });
});

describe("booking service validation (TDD)", () => {
  it.each([0, -1, 1.5, "two", null, undefined])(
    "rejects invalid ticket quantity %s before starting a transaction",
    async (tickets) => {
      const user = await User.findOne({ email: "alice@example.com" });

      const startSessionSpy = jest.spyOn(mongoose, "startSession");

      try {
        await expect(
          bookTickets(eventId, user._id, tickets),
        ).rejects.toMatchObject({
          status: 400,
        });

        expect(startSessionSpy).not.toHaveBeenCalled();

        const event = await Event.findById(eventId);
        expect(event.seatsAvailable).toBe(3);
      } finally {
        startSessionSpy.mockRestore();
      }
    },
  );
});