import { MemoryNotificationScheduler, parseMockNotificationScenario } from "./MemoryNotificationScheduler";
import type { NotificationScheduler } from "./types";

let scheduler: NotificationScheduler | null = null;

export function getNotificationScheduler(): NotificationScheduler {
  // Metro inlines EXPO_PUBLIC_* only on literal access; the variable picks the simulated permission.
  scheduler ??= new MemoryNotificationScheduler(
    parseMockNotificationScenario(process.env.EXPO_PUBLIC_MOCK_NOTIFICATION_SCENARIO),
  );
  return scheduler;
}

export type * from "./types";
