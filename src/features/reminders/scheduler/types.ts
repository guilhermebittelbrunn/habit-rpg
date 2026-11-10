export const REMINDER_PERMISSIONS = ["granted", "denied", "undetermined", "unavailable"] as const;
export type ReminderPermission = (typeof REMINDER_PERMISSIONS)[number];

export interface ReminderRequest {
  identifier: string;
  fireAt: Date;
  title: string;
  body: string;
}

export interface ScheduledReminder {
  identifier: string;
  /** ISO instant. */
  fireAt: string;
  title: string;
  body: string;
}

/** The only door to the device's local notifications. */
export interface NotificationScheduler {
  getPermission(): Promise<ReminderPermission>;
  /** Shows the system prompt while the permission is undetermined; otherwise resolves the current state. */
  requestPermission(): Promise<ReminderPermission>;
  /** Cancels every reminder of the app and schedules these, skipping the ones not in the future. Resolves how many were scheduled. */
  replaceAll(requests: readonly ReminderRequest[]): Promise<number>;
  listScheduled(): Promise<ScheduledReminder[]>;
}
