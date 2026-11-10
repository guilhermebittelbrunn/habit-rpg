import * as Notifications from "expo-notifications";
import type { NotificationScheduler, ReminderPermission, ReminderRequest, ScheduledReminder } from "./types";

// iOS gets a date trigger as a whole-second interval from now, and an interval under one second fails.
const MIN_LEAD_MS = 1000;

function toPermission(status: Notifications.NotificationPermissionsStatus): ReminderPermission {
  if (status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL)
    return "granted";
  if (status.status === Notifications.PermissionStatus.DENIED) return "denied";
  return "undetermined";
}

/** The only file that talks to `expo-notifications`. */
export class ExpoNotificationScheduler implements NotificationScheduler {
  constructor() {
    // Without a handler, iOS hides notifications that arrive while the app is open.
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }

  async getPermission(): Promise<ReminderPermission> {
    try {
      return toPermission(await Notifications.getPermissionsAsync());
    } catch {
      return "unavailable";
    }
  }

  async requestPermission(): Promise<ReminderPermission> {
    try {
      return toPermission(
        await Notifications.requestPermissionsAsync({
          ios: { allowAlert: true, allowSound: true, allowBadge: false },
        }),
      );
    } catch {
      return "unavailable";
    }
  }

  async replaceAll(requests: readonly ReminderRequest[]): Promise<number> {
    await Notifications.cancelAllScheduledNotificationsAsync();
    const earliest = Date.now() + MIN_LEAD_MS;
    const upcoming = requests.filter((request) => request.fireAt.getTime() > earliest);
    for (const request of upcoming) {
      await Notifications.scheduleNotificationAsync({
        identifier: request.identifier,
        content: {
          title: request.title,
          body: request.body,
          sound: "default",
          // The pending request keeps only the interval left, so the instant travels in the payload.
          data: { fireAt: request.fireAt.toISOString() },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: request.fireAt },
      });
    }
    return upcoming.length;
  }

  async listScheduled(): Promise<ScheduledReminder[]> {
    const requests = await Notifications.getAllScheduledNotificationsAsync();
    return requests.map((request) => {
      const fireAt = request.content.data?.fireAt;
      return {
        identifier: request.identifier,
        fireAt: typeof fireAt === "string" ? fireAt : "",
        title: request.content.title ?? "",
        body: request.content.body ?? "",
      };
    });
  }
}
