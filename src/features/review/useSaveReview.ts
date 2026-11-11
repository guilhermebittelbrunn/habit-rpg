import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { applyReviewChoices, reviewChoicesOf, reviewWeek } from "@/engine/progression";
import type { ErrorCode } from "@/i18n/errors";
import { useReviewSession } from "@/state/review";
import { toErrorCode } from "../app/toErrorCode";
import { celebrateReview } from "../celebrations/celebrateReview";
import { requestReminderSync } from "../reminders/syncReminders";

export interface SaveReview {
  isSaving: boolean;
  /** The review is saved; the screen is about to leave. */
  saved: boolean;
  errorCode: ErrorCode | null;
  /** Resolves true once saved; a second tap while saving does nothing. */
  confirm(): Promise<boolean>;
}

export function useSaveReview(): SaveReview {
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function confirm(): Promise<boolean> {
    if (savingRef.current) return false;
    const session = useReviewSession.getState();
    const { loaded } = session;
    if (!loaded) return false;
    savingRef.current = true;
    setIsSaving(true);
    setErrorCode(null);
    let done = false;
    try {
      const input = { ...loaded.input, notes: session.notes };
      const result = reviewWeek(input);
      const choices = reviewChoicesOf(result, session.acceptSuggestion, session.decisions);
      const applied = applyReviewChoices(input, result, choices);
      const db = await openDatabase();
      // Without the total before, the review still saves; it only goes without a celebration.
      const totalXpBefore = await new XpRepository(db).total().catch(() => null);
      const now = new Date();
      await new ReviewRepository(db).save({ programId: loaded.programId, result: applied }, now);
      done = true;
      if (totalXpBefore !== null) {
        await celebrateReview({ db, now, applied, completions: input.completions, totalXpBefore });
      }
    } catch (error) {
      setErrorCode(toErrorCode(error));
    }
    if (done) {
      // The button stays locked: the screen leaves for Today right after.
      setSaved(true);
      session.finish();
      void requestReminderSync();
    } else {
      savingRef.current = false;
      setIsSaving(false);
    }
    return done;
  }

  return { isSaving, saved, errorCode, confirm };
}
