import { HEALTH_BASELINE_DAYS, SLEEP_MEDIAN_DAYS } from "@/engine/constants";
import type { HealthBaselineInput } from "@/engine/types";
import { getHealthProvider } from "@/health";
import type { HealthReading } from "@/state/onboarding";
import { toLocalDate } from "../app/localDate";

/** A failed read counts as no data: health never blocks the onboarding. */
export async function readHealth(now: Date): Promise<HealthReading | null> {
  const today = toLocalDate(now);
  const provider = getHealthProvider();
  try {
    const [window, sleepWindow] = await Promise.all([
      provider.getBaseline(HEALTH_BASELINE_DAYS, today),
      provider.getBaseline(SLEEP_MEDIAN_DAYS, today),
    ]);
    return { window, sleepWindow, source: provider.source };
  } catch {
    return null;
  }
}

export function hasHealthData(reading: HealthReading | null): reading is HealthReading {
  if (!reading) return false;
  const { avgDailySteps, workoutsPerWeek, avgSleepHours } = reading.window;
  return (
    avgDailySteps !== null ||
    workoutsPerWeek !== null ||
    avgSleepHours !== null ||
    reading.sleepWindow.sleep !== null
  );
}

export function toBaselineInput(reading: HealthReading | null): HealthBaselineInput | null {
  if (!reading) return null;
  const { avgDailySteps, workoutsPerWeek, avgSleepHours } = reading.window;
  if (avgDailySteps === null && workoutsPerWeek === null && avgSleepHours === null) return null;
  return { avgDailySteps, workoutsPerWeek, avgSleepHours };
}

export function toMedianWakeTime(reading: HealthReading | null): string | null {
  return reading?.sleepWindow.sleep?.medianWakeTime ?? null;
}
