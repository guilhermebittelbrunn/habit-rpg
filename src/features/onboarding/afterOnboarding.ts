import type { NotificationScheduler } from "../reminders/scheduler/types";

export type AfterOnboardingRoute = "/contract";
export type AfterContractRoute = "/reminders" | "/today";

/** The program is saved; the streak contract and the commitment come before anything else. */
export function routeAfterOnboarding(): AfterOnboardingRoute {
  return "/contract";
}

/** Asks about reminders only while iOS has never been asked; any other answer goes straight to Today. */
export async function routeAfterContract(scheduler: NotificationScheduler): Promise<AfterContractRoute> {
  try {
    return (await scheduler.getPermission()) === "undetermined" ? "/reminders" : "/today";
  } catch {
    return "/today";
  }
}
