import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { decisionPrompts, ratePercent, reviewWeek } from "@/engine/progression";
import type { LocalDate, PendingReview, WeekReviewResult } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { useReviewSession } from "@/state/review";
import { toErrorCode } from "../app/toErrorCode";
import { loadReviewInput } from "./loadReviewInput";

export interface ReviewOpening {
  questCount: number;
  /** Whole-week percent; null when nothing was scheduled. */
  percent: number | null;
  /** Quests below the rate band: the liking part needs this week's rating, which comes later. */
  decisionCount: number;
  /** null in the last week of the program. */
  nextWeekNumber: number | null;
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "none" }
  | { status: "ready"; pending: PendingReview; opening: ReviewOpening };

function openingOf(preview: WeekReviewResult): ReviewOpening {
  return {
    questCount: preview.quests.length,
    percent: ratePercent(preview.done, preview.scheduled),
    decisionCount: decisionPrompts(preview).length,
    nextWeekNumber: preview.nextWeek?.weekNumber ?? null,
  };
}

export type WeeklyReview = LoadState & {
  retry(): void;
  /** "Not now": back to Today while the week can still be deferred. */
  later(): void;
  /** Leaves a review that failed to load; Today stops sending the person back to it in this session. */
  goToday(): void;
};

/** The pending week with what was done in it, before any rating; the session store keeps the input. */
export function useWeeklyReview(today: LocalDate): WeeklyReview {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const start = useReviewSession((session) => session.start);
  const defer = useReviewSession((session) => session.defer);
  const pendingWeek = useRef<number | null>(null);
  const latestRequest = useRef(0);

  const load = useCallback(() => {
    const request = ++latestRequest.current;
    const read = async () => {
      const loaded = await loadReviewInput(today, (pending) => {
        pendingWeek.current = pending.weekNumber;
      });
      if (!loaded) return null;
      return { loaded, preview: reviewWeek({ ...loaded.input, notes: {} }) };
    };
    read().then(
      (data) => {
        if (request !== latestRequest.current) return;
        if (!data) {
          setState({ status: "none" });
          return;
        }
        start(data.loaded);
        setState({ status: "ready", pending: data.loaded.pending, opening: openingOf(data.preview) });
      },
      (error: unknown) => {
        if (request !== latestRequest.current) return;
        setState({ status: "error", errorCode: toErrorCode(error) });
      },
    );
  }, [today, start]);

  useEffect(load, [load]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    load();
  }, [load]);

  const weekNumber = state.status === "ready" ? state.pending.weekNumber : null;

  const later = useCallback(() => {
    if (weekNumber !== null) defer({ weekNumber, anyDay: false });
    router.replace("/today");
  }, [weekNumber, defer]);

  const goToday = useCallback(() => {
    if (pendingWeek.current !== null) defer({ weekNumber: pendingWeek.current, anyDay: true });
    router.replace("/today");
  }, [defer]);

  return { ...state, retry, later, goToday };
}
