import type { NotificationScheduler } from "../reminders/scheduler/types";

export type AfterOnboardingRoute = "/reminders" | "/today";

/** Asks about reminders only while iOS has never been asked; any other answer goes straight to Today. */
export async function routeAfterOnboarding(scheduler: NotificationScheduler): Promise<AfterOnboardingRoute> {
  try {
    return (await scheduler.getPermission()) === "undetermined" ? "/reminders" : "/today";
  } catch {
    return "/today";
  }
}
