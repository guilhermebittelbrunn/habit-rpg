import { useEffect } from "react";
import { AppState } from "react-native";
import { requestReminderSync } from "./syncReminders";

/** Reschedules the reminders once the app is ready and whenever it comes back to the foreground. */
export function useReminderSync(ready: boolean): void {
  useEffect(() => {
    if (!ready) return;
    void requestReminderSync();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void requestReminderSync();
    });
    return () => subscription.remove();
  }, [ready]);
}
