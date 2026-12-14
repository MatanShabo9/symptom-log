import request from "supertest";
import { createApp } from "./app";
import { EntryStore } from "./store";

const valid = { date: "2026-01-10", symptom: "Headache ", severity: 5, notes: "test" };

function setup() {
  return createApp(new EntryStore());
}

describe("entries API", () => {
  it("starts empty and returns a created entry", async () => {
    const app = setup();
    expect((await request(app).get("/api/entries")).body).toEqual([]);

    const res = await request(app).post("/api/entries").send(valid);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ symptom: "headache", severity: 5 });
    expect(res.body.id).toBeTruthy();
  });

  it("rejects out-of-range severity", async () => {
    const res = await request(setup()).post("/api/entries").send({ ...valid, severity: 11 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/severity/);
  });

  it("rejects malformed dates", async () => {
    const res = await request(setup()).post("/api/entries").send({ ...valid, date: "10/01/2026" });
    expect(res.status).toBe(400);
  });

  it("filters by date range and sorts ascending", async () => {
    const app = setup();
    for (const date of ["2026-01-12", "2026-01-05", "2026-01-20"]) {
      await request(app).post("/api/entries").send({ ...valid, date });
    }
    const res = await request(app).get("/api/entries?from=2026-01-12&to=2026-01-20");
    expect(res.body.map((e: { date: string }) => e.date)).toEqual(["2026-01-12", "2026-01-20"]);
  });

  it("deletes an entry and 404s on unknown ids", async () => {
    const app = setup();
    const { body } = await request(app).post("/api/entries").send(valid);
    expect((await request(app).delete(`/api/entries/${body.id}`)).status).toBe(204);
    expect((await request(app).delete(`/api/entries/${body.id}`)).status).toBe(404);
  });
});
