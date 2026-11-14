import { router } from "expo-router";
import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { nextCycle, pendingReview } from "@/engine/progression";
import type { ErrorCode } from "@/i18n/errors";
import { useReviewSession } from "@/state/review";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { requestReminderSync } from "../reminders/syncReminders";
import { loadProgramState } from "../today/loadProgramState";

export interface StartNextCycle {
  isBusy: boolean;
  errorCode: ErrorCode | null;
  /** Starts the next cycle today with the quests still in formation; a second tap while busy does nothing. */
  start(): Promise<void>;
}

function leaveTo(href: "/" | "/today" | "/contract"): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

/**
 * The next cycle goes through the contract like a new program. When the latest program is no longer the one that
 * ended, another tap or tab already started the cycle, and the contract screen sends to Today once it is signed.
 */
export function useStartNextCycle(): StartNextCycle {
  const [isBusy, setIsBusy] = useState(false);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const busyRef = useRef(false);

  async function start(): Promise<void> {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsBusy(true);
    setErrorCode(null);
    try {
      const now = new Date();
      const today = toLocalDate(now);
      const db = await openDatabase();
      const loaded = await loadProgramState(db);
      if (!loaded) return leaveTo("/");
      if (today <= loaded.program.endDate) return leaveTo("/contract");
      const lastReviewedWeek = await new ReviewRepository(db).getLastReviewedWeek(loaded.program.id);
      if (pendingReview({ ...loaded, today, lastReviewedWeek }) !== null) return leaveTo("/today");
      const cycle = nextCycle({ ...loaded, startDate: today });
      await new ProgramRepository(db).createNextCycle({ fromProgramId: loaded.program.id, cycle }, now);
      useReviewSession.getState().finish();
      void requestReminderSync();
      leaveTo("/contract");
    } catch (error) {
      setErrorCode(toErrorCode(error));
    } finally {
      busyRef.current = false;
      setIsBusy(false);
    }
  }

  return { isBusy, errorCode, start };
}
