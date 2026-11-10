import { useEffect, useState } from "react";
import { type HealthReading, useOnboardingSession } from "@/state/onboarding";
import { hasHealthData, readHealth } from "./healthInput";

export type HealthRead =
  | { status: "loading" }
  | { status: "noData" }
  | { status: "ready"; reading: HealthReading };

/** Reads the health baseline once per session; a failed or empty read shows as "no data". */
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
  return hasHealthData(reading) ? { status: "ready", reading } : { status: "noData" };
}
