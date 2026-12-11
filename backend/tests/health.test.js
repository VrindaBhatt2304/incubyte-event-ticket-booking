import { jest, describe, it, expect } from "@jest/globals";
import request from "supertest";
import app from "../src/app.js";
describe("health", () => {
  it("returns OK", async () => {
    const r = await request(app).get("/api/health");
    expect(r.status).toBe(200);
    expect(r.body.status).toBe("ok");
  });
  it("rejects unknown routes", async () => {
    expect((await request(app).get("/missing")).status).toBe(404);
  });
});
