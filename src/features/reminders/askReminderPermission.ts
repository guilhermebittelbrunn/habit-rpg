import type { NotificationScheduler, ReminderPermission } from "./scheduler/types";

/** Shows the iOS prompt (when it was never answered) and, once allowed, runs `onGranted` to schedule the reminders. */
export async function askReminderPermission(
  scheduler: NotificationScheduler,
  onGranted: () => Promise<unknown>,
): Promise<ReminderPermission> {
  let answer: ReminderPermission;
  try {
    answer = await scheduler.requestPermission();
  } catch {
    return "unavailable";
  }
  if (answer === "granted") await onGranted();
  return answer;
}
