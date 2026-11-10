import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { reviewWeek } from "@/engine/progression";
import type { LocalDate, PendingReview, QuestId, QuestNotes, WeekReviewResult } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { useReviewSession } from "@/state/review";
import { toErrorCode } from "../app/toErrorCode";
import { loadReviewInput } from "./loadReviewInput";

type LoadState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "none" }
  | { status: "ready"; pending: PendingReview; preview: WeekReviewResult };

export type WeeklyReview = LoadState & {
  notes: Readonly<Partial<Record<QuestId, QuestNotes>>>;
  setNote(questId: QuestId, field: keyof QuestNotes, value: number): void;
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
  const notes = useReviewSession((session) => session.notes);
  const setNote = useReviewSession((session) => session.setNote);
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
        setState({ status: "ready", pending: data.loaded.pending, preview: data.preview });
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

  return { ...state, notes, setNote, retry, later, goToday };
}
