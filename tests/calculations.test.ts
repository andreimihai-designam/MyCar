import { describe, it, expect } from "vitest";
import {
  fuelCost,
  scaled,
  bani,
  consumption,
  daysUntil,
  addMonths,
  validateData,
  maintenanceStatus,
  type Entity,
} from "../src/schema";
const row = (data: Record<string, string>): Entity => ({
  id: crypto.randomUUID(),
  vehicleId: crypto.randomUUID(),
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  revision: 1,
  data,
});
describe("financial and fuel calculations", () => {
  it("rounds exact decimal fuel price once at the bani boundary", () => {
    expect(fuelCost("10.125", "7.499")).toBe(7593);
    expect(bani("0.29")).toBe(29);
    expect(scaled("1.005")).toBe(101n);
  });
  it("includes intermediate partial fills and excludes the starting fill", () => {
    const logs = [
      row({
        date: "2026-01-01",
        odometer: "1000",
        liters: "40",
        price: "7",
        full: "Da",
      }),
      row({
        date: "2026-01-02",
        odometer: "1200",
        liters: "10",
        price: "7",
        full: "Nu",
      }),
      row({
        date: "2026-01-03",
        odometer: "1500",
        liters: "20",
        price: "8",
        full: "Da",
      }),
    ];
    expect(consumption(logs)).toMatchObject({
      average: 6,
      totalKm: 500,
      totalLiters: 30,
      totalCost: 23000,
    });
  });
  it("requires two full fills and a positive distance", () => {
    expect(
      consumption([
        row({ date: "2026-01-01", odometer: "1000", liters: "20", full: "Da" }),
      ]).average,
    ).toBeNull();
  });
  it("calculates a distance-weighted average across intervals", () => {
    const logs = [
      row({ date: "2026-01-01", odometer: "0", liters: "1", full: "Da" }),
      row({ date: "2026-01-02", odometer: "100", liters: "10", full: "Da" }),
      row({ date: "2026-01-03", odometer: "1000", liters: "45", full: "Da" }),
    ];
    expect(consumption(logs).average).toBe(5.5);
  });
});
describe("calendar and validation", () => {
  it("uses calendar days across a daylight-saving boundary", () => {
    expect(daysUntil("2026-03-30", "2026-03-28")).toBe(2);
    expect(daysUntil("2026-01-01", "2026-01-02")).toBe(-1);
  });
  it("clamps month arithmetic to the last calendar day", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
  });
  it("uses the first maintenance threshold reached", () => {
    const t = row({
      lastDate: "2025-01-01",
      intervalMonths: "12",
      lastOdometer: "10000",
      intervalKm: "10000",
    });
    expect(maintenanceStatus(t, 15000, "2026-01-02").overdue).toBe(true);
    expect(maintenanceStatus(t, 21000, "2025-06-01").overdue).toBe(true);
  });
  it("rejects invalid dates, unknown enums, invalid money and fractional odometer", () => {
    expect(() =>
      validateData("odometer_logs", { date: "2026-02-30", odometer: "10" }),
    ).toThrow();
    expect(() =>
      validateData("fluid_checks", {
        date: "2026-01-01",
        fluid: "Ulei",
        status: "Perfect",
      }),
    ).toThrow();
    expect(() =>
      validateData("expenses", {
        date: "2026-01-01",
        category: "Test",
        description: "Test",
        amount: "1.234",
      }),
    ).toThrow();
    expect(() =>
      validateData("odometer_logs", { date: "2026-01-01", odometer: "1.5" }),
    ).toThrow();
  });
});
