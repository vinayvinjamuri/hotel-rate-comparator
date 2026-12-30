import { proxyActivities } from "@temporalio/workflow";
import type * as activities from "../activities/supplierActivities";
import type { SearchInput, Hotel } from "../types";
import { resolveHotelResults } from "../compare";

const { getSupplierA, getSupplierB } = proxyActivities<typeof activities>({
  startToCloseTimeout: "5 seconds",
  retry: { initialInterval: "200 milliseconds", maximumInterval: "1 second", maximumAttempts: 3 }
});

export async function compareHotelRates(input: SearchInput): Promise<Hotel> {
  const results = await Promise.allSettled([getSupplierA(input), getSupplierB(input)]);
  return resolveHotelResults(results);
}
