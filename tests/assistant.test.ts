import { describe, it, expect } from "vitest";
import { recommendations } from "../src/assistant";
import { kinds } from "../src/data";
import { type Entity } from "../src/schema";
const row = (data: Record<string, string>): Entity => ({
  id: crypto.randomUUID(),
  vehicleId: crypto.randomUUID(),
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  revision: 1,
  data,
});
const empty = (): Record<string, Entity[]> =>
  Object.fromEntries(kinds.map((k) => [k, []]));
describe("deterministic recommendations", () => {
  it("reports an expired document once and explains its date", () => {
    const r = empty();
    r.documents = [row({ name: "RCA", expiry: "2026-01-01" })];
    const alerts = recommendations(r, {}, "2026-01-02");
    expect(alerts.filter((a) => a.id.startsWith("doc-"))).toHaveLength(1);
    expect(alerts.find((a) => a.id.startsWith("doc-"))?.priority).toBe(0);
    expect(new Set(alerts.map((a) => a.id)).size).toBe(alerts.length);
  });
  it("uses the renewed document instead of warning about old history", () => {
    const r = empty();
    r.documents = [
      row({ name: "RCA", expiry: "2025-01-01" }),
      row({ name: "RCA", expiry: "2027-01-01" }),
    ];
    expect(
      recommendations(r, {}, "2026-01-02").some((a) => a.id.startsWith("doc-")),
    ).toBe(false);
  });
  it("warns about repeated low observations without diagnosing a leak", () => {
    const r = empty();
    r.fluid_checks = [
      row({ date: "2026-01-01", fluid: "Ulei motor", status: "Sub minim" }),
      row({
        date: "2026-01-02",
        fluid: "Ulei motor",
        status: "Aproape de minim",
      }),
    ];
    expect(
      recommendations(r, {}, "2026-01-03").find(
        (a) => a.id === "fluid-Ulei motor",
      )?.reason,
    ).toContain("repetat");
  });
  it("evaluates a configurable budget using stored bani", () => {
    const r = empty();
    r.budgets = [row({ month: "2026-01", amount: "10" })];
    r.expenses = [row({ date: "2026-01-01", amount: "10.01" })];
    expect(
      recommendations(r, {}, "2026-01-02").some(
        (a) => a.id === "budget-2026-01",
      ),
    ).toBe(true);
  });
});
