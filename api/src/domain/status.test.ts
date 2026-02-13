import { describe, expect, it } from "vitest";
import { canTransition, type OrderStatus } from "./status";

describe("canTransition", () => {
  const statuses: OrderStatus[] = ["new", "processed", "canceled"];

  it("allows transitions required by assignment", () => {
    expect(canTransition("new", "processed")).toBe(true);
    expect(canTransition("new", "canceled")).toBe(true);
    expect(canTransition("processed", "canceled")).toBe(true);
  });

  it("rejects all non-listed transitions", () => {
    const allowed = new Set(["new:processed", "new:canceled", "processed:canceled"]);

    for (const from of statuses) {
      for (const to of statuses) {
        const key = `${from}:${to}`;
        expect(canTransition(from, to)).toBe(allowed.has(key));
      }
    }
  });
});
