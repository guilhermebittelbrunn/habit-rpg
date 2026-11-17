import { useEffect, useState } from "react";
import { isMeasuredHealthSource } from "@/engine/health";
import { type HealthReading, useOnboardingSession } from "@/state/onboarding";
import { hasHealthData, readHealth } from "./healthInput";

export type HealthRead =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "noData" }
  | { status: "ready"; reading: HealthReading };

/**
 * Reads the health baseline once per session. A reading that is not a measurement shows as "unavailable";
 * a failed or empty one as "no data".
 */
export function useHealthRead(): HealthRead {
  const baseline = useOnboardingSession((state) => state.baseline);
  const [reading, setReading] = useState<HealthReading | null | undefined>(baseline);

  useEffect(() => {
    if (baseline !== undefined) {
      setReading(baseline);
      return;
    }
    let active = true;
    readHealth(new Date()).then((result) => {
      useOnboardingSession.getState().setBaseline(result);
      if (active) setReading(result);
    });
    return () => {
      active = false;
    };
  }, [baseline]);

  if (reading === undefined) return { status: "loading" };
  if (reading !== null && !isMeasuredHealthSource(reading.source)) return { status: "unavailable" };
  return hasHealthData(reading) ? { status: "ready", reading } : { status: "noData" };
}
