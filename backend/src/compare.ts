import { ApplicationFailure } from "@temporalio/common";
import type { Hotel } from "./types";

export function resolveHotelResults(results: PromiseSettledResult<Hotel[]>[]): Hotel {
  const hotels = results.flatMap(result => result.status === "fulfilled" ? result.value : []);
  if (hotels.length === 0) {
    const failures = results.filter(result => result.status === "rejected").length;
    if (failures === 2) throw ApplicationFailure.nonRetryable("Both hotel suppliers failed", "BothSuppliersFailed");
    throw ApplicationFailure.nonRetryable("No hotels found", "NoHotelsFound");
  }
  hotels.sort((a, b) => a.price - b.price || (a.supplier === "Supplier A" ? -1 : 1));
  return hotels[0];
}
