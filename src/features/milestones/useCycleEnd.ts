import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { type CycleSummary, cycleSummary } from "@/engine/insight";
import { pendingReview } from "@/engine/progression";
import type { LocalDate } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { loadProgramState } from "../today/loadProgramState";

type CycleEndState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | { status: "not_finished" }
  /** The last week's review may still graduate quests, so the summary waits for it. */
  | { status: "review_pending" }
  | { status: "ready"; summary: CycleSummary };

export type CycleEnd = CycleEndState & { reload(): void };

async function loadCycleEnd(today: LocalDate): Promise<CycleEndState> {
  const db = await openDatabase();
  const [loaded, totalXp] = await Promise.all([loadProgramState(db), new XpRepository(db).total()]);
  if (!loaded) return { status: "no_program" };
  if (today <= loaded.program.endDate) return { status: "not_finished" };
  const lastReviewedWeek = await new ReviewRepository(db).getLastReviewedWeek(loaded.program.id);
  if (pendingReview({ ...loaded, today, lastReviewedWeek }) !== null) return { status: "review_pending" };
  const summary = cycleSummary({
    program: loaded.program,
    weeks: loaded.weeks,
    quests: loaded.quests,
    completions: loaded.completions,
    today,
    totalXp,
    commitmentSigned: loaded.program.commitmentSignedAt !== null,
  });
  return { status: "ready", summary };
}

/** Summary of the latest program once Day 66 is over, read again when the screen gains focus or the day changes. */
export function useCycleEnd(today: LocalDate): CycleEnd {
  const [state, setState] = useState<CycleEndState>({ status: "loading" });
  const latestRequest = useRef(0);

  // Only the latest read lands: a slow read from before the day changed must not overwrite a newer one.
  const load = useCallback(() => {
    const request = ++latestRequest.current;
    loadCycleEnd(today).then(
      (next) => {
        if (request === latestRequest.current) setState(next);
      },
      (error: unknown) => {
        if (request === latestRequest.current) setState({ status: "error", errorCode: toErrorCode(error) });
      },
    );
  }, [today]);

  useFocusEffect(load);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    load();
  }, [load]);

  return { ...state, reload: state.status === "error" ? retry : load };
}
