import type { NotificationScheduler, ReminderPermission, ReminderRequest, ScheduledReminder } from "./types";

export const MOCK_NOTIFICATION_SCENARIOS = ["ask", "granted", "refuse", "denied", "scheduleError"] as const;
export type MockNotificationScenario = (typeof MOCK_NOTIFICATION_SCENARIOS)[number];

/** Scenario named by a build-time variable; anything unknown falls back to `ask`. */
export function parseMockNotificationScenario(value: string | undefined): MockNotificationScenario {
  return MOCK_NOTIFICATION_SCENARIOS.find((scenario) => scenario === value) ?? "ask";
}

const INITIAL_PERMISSION: Readonly<Record<MockNotificationScenario, ReminderPermission>> = {
  ask: "undetermined",
  granted: "granted",
  refuse: "undetermined",
  denied: "denied",
  scheduleError: "granted",
};

const ANSWER_TO_PROMPT: Readonly<Record<MockNotificationScenario, ReminderPermission>> = {
  ask: "granted",
  granted: "granted",
  refuse: "denied",
  denied: "denied",
  scheduleError: "granted",
};

/** Keeps the reminders in memory, for the web build, where the system notifications do not exist. */
export class MemoryNotificationScheduler implements NotificationScheduler {
  private permission: ReminderPermission;
  private scheduled: ReminderRequest[] = [];

  constructor(private readonly scenario: MockNotificationScenario) {
    this.permission = INITIAL_PERMISSION[scenario];
  }

  async getPermission(): Promise<ReminderPermission> {
    return this.permission;
  }

  async requestPermission(): Promise<ReminderPermission> {
    if (this.permission === "undetermined") this.permission = ANSWER_TO_PROMPT[this.scenario];
    return this.permission;
  }

  async replaceAll(requests: readonly ReminderRequest[]): Promise<number> {
    if (this.scenario === "scheduleError") throw new Error("Simulated scheduling failure");
    const now = Date.now();
    this.scheduled = requests
      .filter((request) => request.fireAt.getTime() > now)
      .sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());
    return this.scheduled.length;
  }

  async listScheduled(): Promise<ScheduledReminder[]> {
    return this.scheduled.map((request) => ({
      identifier: request.identifier,
      fireAt: request.fireAt.toISOString(),
      title: request.title,
      body: request.body,
    }));
  }
}
