import { describe, expect, it } from "vitest";

import { compute } from "@/lib/calc";
import { POST } from "./route";

const endpoint = "http://localhost/api/calc";

describe("POST /api/calc", () => {
  it("returns a calculation for valid payloads", async () => {
    const payload = {
      hours: 40,
      ratePerHour: 100,
      fixedCosts: 500,
      overheadPct: 10,
      taxPct: 20,
      discountPct: 5,
      currency: "USD" as const,
    };

    const request = new Request(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const body = await response.json();
    const expectedResult = compute({
      hours: payload.hours,
      ratePerHour: payload.ratePerHour,
      fixedCosts: payload.fixedCosts,
      overheadPct: payload.overheadPct,
      taxPct: payload.taxPct,
      discountPct: payload.discountPct,
    });

    expect(body).toEqual({
      currency: payload.currency,
      input: {
        hours: payload.hours,
        ratePerHour: payload.ratePerHour,
        fixedCosts: payload.fixedCosts,
        overheadPct: payload.overheadPct,
        taxPct: payload.taxPct,
        discountPct: payload.discountPct,
        currency: payload.currency,
      },
      result: expectedResult,
    });
  });

  it("returns validation errors for invalid payloads", async () => {
    const payload = {
      hours: "not-a-number",
      ratePerHour: 100,
      fixedCosts: 500,
      overheadPct: 10,
      taxPct: 20,
      discountPct: 5,
      currency: "GBP" as const,
    };

    const request = new Request(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(Array.isArray(body.errors)).toBe(true);
    expect(body.errors[0]?.path?.[0]).toBe("hours");
  });
});
