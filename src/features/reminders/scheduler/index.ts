import { ExpoNotificationScheduler } from "./ExpoNotificationScheduler";
import type { NotificationScheduler } from "./types";

let scheduler: NotificationScheduler | null = null;

export function getNotificationScheduler(): NotificationScheduler {
  scheduler ??= new ExpoNotificationScheduler();
  return scheduler;
}

export type * from "./types";
