import { MEASURED_HEALTH_SOURCES } from "./constants";
import type { HealthBaselineInput, HealthDataSource } from "./types";

export function isMeasuredHealthSource(source: HealthDataSource | null): boolean {
  return source !== null && MEASURED_HEALTH_SOURCES.includes(source);
}

export function measuredBaseline(
  baseline: HealthBaselineInput | null,
  source: HealthDataSource | null,
): HealthBaselineInput | null {
  return isMeasuredHealthSource(source) ? baseline : null;
}

export function measuredWakeTime(input: {
  medianWakeTime: string | null;
  healthSource: HealthDataSource | null;
}): string | null {
  return isMeasuredHealthSource(input.healthSource) ? input.medianWakeTime : null;
}

export function measuredSleepHours(hours: number | null, source: HealthDataSource | null): number | null {
  return isMeasuredHealthSource(source) ? hours : null;
}
