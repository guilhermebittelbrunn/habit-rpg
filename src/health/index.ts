import { MockHealthProvider } from "./MockHealthProvider";
import type { HealthProvider } from "./types";

let provider: HealthProvider | null = null;

export function getHealthProvider(): HealthProvider {
  provider ??= new MockHealthProvider("typical");
  return provider;
}

export type { MockHealthScenario } from "./MockHealthProvider";
export { MockHealthProvider } from "./MockHealthProvider";
export type * from "./types";
