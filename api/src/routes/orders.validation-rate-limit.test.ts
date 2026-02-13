import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app";

describe("orders routes validation and rate limit", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = buildApp({ db: {} as any });
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it("returns 400 for invalid create payload", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/orders",
      payload: {
        customer_email: "not-an-email",
        items: [{ sku: "ABC", qty: 1 }],
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      ok: false,
      error_code: 1001,
      message: "Validation error",
    });
  });

  it("returns 400 for invalid id param", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/orders/not-a-number",
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      ok: false,
      error_code: 1001,
      message: "Validation error",
    });
  });

  it("returns 400 for invalid patch payload", async () => {
    const response = await app.inject({
      method: "PATCH",
      url: "/api/orders/1/status",
      payload: {
        status: "done",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({
      ok: false,
      error_code: 1001,
      message: "Validation error",
    });
  });

  it("returns 429 after exceeding per-route rate limit", async () => {
    const statuses: number[] = [];

    for (let i = 0; i < 21; i += 1) {
      const response = await app.inject({
        method: "POST",
        url: "/api/orders",
        payload: {
          customer_email: "bad-email",
          items: [{ sku: "ABC", qty: 1 }],
        },
      });
      statuses.push(response.statusCode);
    }

    expect(statuses.slice(0, 20).every((status) => status === 400)).toBe(true);
    expect(statuses[20]).toBe(429);

    const final = await app.inject({
      method: "POST",
      url: "/api/orders",
      payload: {
        customer_email: "bad-email",
        items: [{ sku: "ABC", qty: 1 }],
      },
    });

    expect(final.statusCode).toBe(429);
    expect(final.json()).toEqual({
      ok: false,
      error_code: 1004,
      message: "Rate limit exceeded",
    });
  });
});
