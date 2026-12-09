import "server-only";
import { cache } from "react";
import type { Comparable, Detail, Vehicle } from "./vehicles";

export type Legacy = { status: "legacy"; requestedId: string; reason: "model_year_unverified" | "configuration_changed"; replacement: Vehicle | null };
type Missing = { status: "not_found"; requestedId: string };
type Found<T> = { status: "found"; vehicle: T };
export type Slot = (Found<Comparable> & { requestedId: string }) | Legacy | Missing;
type Pair =
  | { status: "ready"; a: Found<Comparable>; b: Found<Comparable> }
  | { status: "needs_confirmation" | "unavailable"; a: Slot; b: Slot }
  | { status: "invalid_pair"; reason: "missing_parameter" | "repeated_parameter" | "invalid_id" | "duplicate_id" };

async function readApi<T>(path: string, expectedError?: { code: number; status: string }): Promise<T | null> {
  try {
    const url = new URL(path, process.env.SANHOTO_API_URL || "http://127.0.0.1:5160");
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (response.ok) return await response.json() as T;
    if (response.status === expectedError?.code) {
      const result = await response.json();
      if (result.status === expectedError.status) return result as T;
    }
    console.error("Vehicle API HTTP", response.status);
  } catch {
    console.error("Could not read vehicle API response");
  }
  return null;
}

export const catalog = (query = new URLSearchParams()) =>
  readApi<{ items: Vehicle[]; total: number }>("/api/vehicles?" + query);
export const detail = cache(async (id: string) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) return { status: "not_found", requestedId: id } as const;
  return readApi<Found<Detail> | Legacy | Missing>("/api/vehicles/" + id, { code: 404, status: "not_found" });
});
export const comparison = (query: URLSearchParams) =>
  readApi<Pair>("/api/vehicle-comparisons?" + query, { code: 400, status: "invalid_pair" });
