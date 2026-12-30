import { describe, expect, it } from "vitest";
import { resolveHotelResults } from "../src/compare";
import type { Hotel } from "../src/types";

const a: Hotel = { hotelId: "A1", name: "Hotel A", price: 4500, supplier: "Supplier A" };
const b: Hotel = { hotelId: "B1", name: "Hotel B", price: 3900, supplier: "Supplier B" };

describe("hotel rate comparison scenarios", () => {
  it("returns Supplier A when A is cheaper", () => expect(resolveHotelResults([{ status: "fulfilled", value: [{ ...a, price: 3000 }] }, { status: "fulfilled", value: [b] }]).supplier).toBe("Supplier A"));
  it("returns Supplier B when B is cheaper", () => expect(resolveHotelResults([{ status: "fulfilled", value: [a] }, { status: "fulfilled", value: [b] }]).supplier).toBe("Supplier B"));
  it("breaks equal-rate ties deterministically in favour of A", () => expect(resolveHotelResults([{ status: "fulfilled", value: [{ ...a, price: 3900 }] }, { status: "fulfilled", value: [b] }]).supplier).toBe("Supplier A"));
  it("uses B when A fails", () => expect(resolveHotelResults([{ status: "rejected", reason: Error("A down") }, { status: "fulfilled", value: [b] }])).toEqual(b));
  it("uses A when B fails", () => expect(resolveHotelResults([{ status: "fulfilled", value: [a] }, { status: "rejected", reason: Error("B down") }])).toEqual(a));
  it("throws when both suppliers fail", () => expect(() => resolveHotelResults([{ status: "rejected", reason: Error("A down") }, { status: "rejected", reason: Error("B down") }])).toThrow("Both hotel suppliers failed"));
  it("uses the non-empty supplier result", () => expect(resolveHotelResults([{ status: "fulfilled", value: [] }, { status: "fulfilled", value: [b] }])).toEqual(b));
  it("reports no hotels when both suppliers are empty", () => expect(() => resolveHotelResults([{ status: "fulfilled", value: [] }, { status: "fulfilled", value: [] }])).toThrow("No hotels found"));
});
