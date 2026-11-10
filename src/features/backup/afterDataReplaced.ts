import { openDatabase } from "@/data/openDatabase";
import { applyStoredLanguage } from "@/features/app/applyStoredLanguage";
import { requestReminderSync } from "@/features/reminders/syncReminders";
import { useOnboardingSession } from "@/state/onboarding";
import { useReviewSession } from "@/state/review";

/**
 * After the data was swapped out, nothing read before may survive: the review and onboarding sessions belong to the
 * old data, the language may have changed and the reminders follow a different plan.
 */
export async function afterDataReplaced(): Promise<void> {
  useReviewSession.getState().finish();
  useOnboardingSession.getState().reset();
  try {
    await applyStoredLanguage(await openDatabase());
  } catch {
    // The data is already replaced; a failed read keeps the current language until the next launch reads it.
  }
  void requestReminderSync();
}
