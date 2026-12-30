import { Context } from "@temporalio/activity";
import { ApplicationFailure } from "@temporalio/common";
import type { SearchInput, Hotel } from "../types";

async function fetchSupplier(path: string, input: SearchInput): Promise<Hotel[]> {
  const url = new URL(path, process.env.SUPPLIER_BASE_URL ?? "http://127.0.0.1:4000");
  url.searchParams.set("city", input.city);
  url.searchParams.set("checkIn", input.checkIn);
  url.searchParams.set("checkOut", input.checkOut);
  if (input.scenario) url.searchParams.set("scenario", input.scenario);
  url.searchParams.set("attempt", String(Context.current().info.attempt));
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!response.ok) throw new Error(`Supplier returned HTTP ${response.status}`);
    const data = await response.json() as { hotels?: Hotel[] };
    return (data.hotels ?? []).map(h => ({ ...h, supplier: path.includes("supplierA") ? "Supplier A" : "Supplier B" }));
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw ApplicationFailure.nonRetryable("Supplier response exceeded 4.5 seconds", "SupplierTimeout");
    }
    throw error;
  }
}
export async function getSupplierA(input: SearchInput): Promise<Hotel[]> {
  return fetchSupplier("/supplierA/hotels", input);
}
export async function getSupplierB(input: SearchInput): Promise<Hotel[]> {
  return fetchSupplier("/supplierB/hotels", input);
}
