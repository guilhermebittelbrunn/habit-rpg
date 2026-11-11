import { getHealthProvider, type HealthSource } from "@/health";

/** Where the health data shown across the app comes from. */
export function useHealthSource(): HealthSource {
  return getHealthProvider().source;
}
