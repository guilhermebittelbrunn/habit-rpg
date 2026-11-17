import { MockHealthProvider, parseMockHealthScenario } from "./MockHealthProvider";
import type { HealthProvider } from "./types";

let provider: HealthProvider | null = null;

export function getHealthProvider(): HealthProvider {
  // Metro inlines EXPO_PUBLIC_* only on literal access. Without the variable the app has no health data; it turns
  // the simulated numbers on for development and tests.
  provider ??= new MockHealthProvider(parseMockHealthScenario(process.env.EXPO_PUBLIC_MOCK_HEALTH_SCENARIO));
  return provider;
}

export type { MockHealthScenario } from "./MockHealthProvider";
export { MOCK_HEALTH_SCENARIOS, MockHealthProvider, parseMockHealthScenario } from "./MockHealthProvider";
export { meanSleepHours } from "./sleep";
export type * from "./types";
