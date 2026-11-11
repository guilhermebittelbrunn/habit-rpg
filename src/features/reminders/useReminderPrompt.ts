import { useRef, useState } from "react";
import { askReminderPermission } from "./askReminderPermission";
import { getNotificationScheduler, type ReminderPermission } from "./scheduler";
import { requestReminderSync } from "./syncReminders";

export interface ReminderPrompt {
  isRequesting: boolean;
  /** Shows the iOS prompt once and schedules the reminders when allowed; resolves with the answer, or null on a repeat tap. */
  enable(): Promise<ReminderPermission | null>;
}

export function useReminderPrompt(): ReminderPrompt {
  const [isRequesting, setIsRequesting] = useState(false);
  const requestedRef = useRef(false);

  async function enable(): Promise<ReminderPermission | null> {
    if (requestedRef.current) return null;
    requestedRef.current = true;
    setIsRequesting(true);
    // Stays locked after the answer: the screen leaves right after it.
    return askReminderPermission(getNotificationScheduler(), requestReminderSync);
  }

  return { isRequesting, enable };
}
