import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Express } from "express";
import request from "supertest";
import { afterEach, describe, expect, it } from "vitest";
import { createServer } from "../app";
import type { DbSchema, TodoItem } from "../types";

const SEED_ITEMS: TodoItem[] = [
    {
        id: 1,
        label: "Buy milk",
        isDone: false,
        createdAt: 1666874850936,
    },
    {
        id: 2,
        label: "Write API tests",
        isDone: true,
        createdAt: 1666874857611,
        finishedAt: 1666874900000,
    },
    {
        id: 3,
        label: "Review pull request",
        isDone: false,
        createdAt: 1666874866086,
    },
];

const tempDirs: string[] = [];

function createTestApp(): Express {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "todo-server-test-"));
    tempDirs.push(dir);
    const dbPath = path.join(dir, "db.json");
    const fixture: DbSchema = { items: structuredClone(SEED_ITEMS) };
    fs.writeFileSync(dbPath, JSON.stringify(fixture, null, 4), "utf8");
    return createServer({ dbSource: dbPath, logger: false });
}

afterEach(() => {
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    }
});

describe("Todo API server", () => {
    describe("GET /health", () => {
        it("returns 200 with status ok", async () => {
            const app = createTestApp();
            const res = await request(app).get("/health");

            expect(res.status).toBe(200);
            expect(res.body).toEqual({ status: "ok" });
        });
    });

    describe("GET /docs/", () => {
        it("serves Swagger UI HTML", async () => {
            const app = createTestApp();
            const res = await request(app).get("/docs/");

            expect(res.status).toBe(200);
            expect(res.headers["content-type"]).toContain("text/html");
            expect(res.text).toContain("Swagger UI");
        });
    });

    describe("GET /items", () => {
        it("returns seeded todo items", async () => {
            const app = createTestApp();
            const res = await request(app).get("/items");

            expect(res.status).toBe(200);
            expect(res.body).toEqual(SEED_ITEMS);
        });
    });

    describe("POST /items", () => {
        it("trims label, defaults isDone to false, and stamps numeric createdAt", async () => {
            const app = createTestApp();
            const before = Date.now();
            const res = await request(app).post("/items").send({ label: "  Ship release  " });
            const after = Date.now();

            expect(res.status).toBe(201);
            expect(res.body.id).toBeTypeOf("number");
            expect(res.body.label).toBe("Ship release");
            expect(res.body.isDone).toBe(false);
            expect(res.body.createdAt).toBeGreaterThanOrEqual(before);
            expect(res.body.createdAt).toBeLessThanOrEqual(after);
            expect(res.body.finishedAt).toBeUndefined();
        });

        it("rejects blank label with 400", async () => {
            const app = createTestApp();
            const res = await request(app).post("/items").send({ label: "   " });

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
            expect(res.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: "label" })]));
        });

        it("rejects missing label with 400", async () => {
            const app = createTestApp();
            const res = await request(app).post("/items").send({});

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
        });

        it("rejects malformed JSON with 400", async () => {
            const app = createTestApp();
            const res = await request(app).post("/items").set("Content-Type", "application/json").send("{invalid");

            expect(res.status).toBe(400);
            expect(res.body).toEqual({ error: "Invalid JSON payload" });
        });
    });

    describe("POST /items/:id/done (S1)", () => {
        it("sets isDone to true and records numeric finishedAt", async () => {
            const app = createTestApp();
            const before = Date.now();
            const res = await request(app).post("/items/1/done");
            const after = Date.now();

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(1);
            expect(res.body.isDone).toBe(true);
            expect(res.body.finishedAt).toBeTypeOf("number");
            expect(res.body.finishedAt).toBeGreaterThanOrEqual(before);
            expect(res.body.finishedAt).toBeLessThanOrEqual(after);

            const fetched = await request(app).get("/items/1");
            expect(fetched.status).toBe(200);
            expect(fetched.body.isDone).toBe(true);
            expect(fetched.body.finishedAt).toBe(res.body.finishedAt);
        });

        it.each(["abc", "0", "-1"])("returns 400 for invalid ID %s", async (invalidId) => {
            const app = createTestApp();
            const res = await request(app).post(`/items/${invalidId}/done`);

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
            expect(res.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: "id" })]));
        });

        it("returns 404 for non-existent item ID", async () => {
            const app = createTestApp();
            const res = await request(app).post("/items/999999/done");

            expect(res.status).toBe(404);
            expect(res.body).toEqual({ error: "Todo item not found" });
        });
    });

    describe("PATCH /items/:id", () => {
        it("renames and trims label on an existing item", async () => {
            const app = createTestApp();
            const res = await request(app).patch("/items/1").send({ label: "  Buy oat milk  " });

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(1);
            expect(res.body.label).toBe("Buy oat milk");
            expect(res.body.isDone).toBe(false);
        });

        it("clears finishedAt to null when unchecking an item", async () => {
            const app = createTestApp();
            const res = await request(app).patch("/items/2").send({ isDone: false });

            expect(res.status).toBe(200);
            expect(res.body.id).toBe(2);
            expect(res.body.isDone).toBe(false);
            expect(res.body.finishedAt).toBeNull();
        });

        it("rejects empty payload with 400", async () => {
            const app = createTestApp();
            const res = await request(app).patch("/items/1").send({});

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
        });

        it("rejects blank label with 400", async () => {
            const app = createTestApp();
            const res = await request(app).patch("/items/1").send({ label: "   " });

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
        });

        it("rejects unknown fields with 400", async () => {
            const app = createTestApp();
            const res = await request(app).patch("/items/1").send({ label: "Valid", unexpected: true });

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
        });

        it.each(["abc", "0", "-1"])("rejects invalid ID %s with 400", async (invalidId) => {
            const app = createTestApp();
            const res = await request(app).patch(`/items/${invalidId}`).send({ label: "Updated" });

            expect(res.status).toBe(400);
            expect(res.body.error).toBe("Validation failed");
            expect(res.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: "id" })]));
        });
    });

    describe("DELETE /items/:id", () => {
        it("removes the item and subsequent GET returns 404", async () => {
            const app = createTestApp();
            const delRes = await request(app).delete("/items/1");

            expect(delRes.status).toBe(200);

            const getRes = await request(app).get("/items/1");
            expect(getRes.status).toBe(404);
        });
    });
});
