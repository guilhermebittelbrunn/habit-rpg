import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AmountRepository } from "@/data/repositories/AmountRepository";
import { CheckinRepository } from "@/data/repositories/CheckinRepository";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { SkipRepository } from "@/data/repositories/SkipRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import {
  buildDayBoard,
  canCheckIn,
  daysUntilStart,
  isEditableDay,
  pendingReview,
} from "@/engine/progression";
import type { Vice } from "@/engine/questionnaire";
import type { AnchorGroup, DayBoard, Energy, LocalDate, PendingReview, QuestDayStatus } from "@/engine/types";
import { type ProgramSummary, programSummary } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { loadAnsweredVices } from "../shadows/loadAnsweredVices";
import { loadProgramState } from "./loadProgramState";
import { type DateBounds, type SelectedDate, useSelectedDate } from "./useSelectedDate";

export interface TodayData {
  programId: number;
  /** Days left before Day 1; 0 once the program started. */
  startsIn: number;
  /** Day 1, shown read-only while the program has not started; null after that. */
  firstDay: DayBoard | null;
  bounds: DateBounds;
  board: DayBoard;
  summary: ProgramSummary;
  /** Energy checked in on the selected day. */
  energy: Energy | null;
  /** Completing, undoing and skipping are open on the selected day. */
  editable: boolean;
  /** The energy check-in is open on the selected day. */
  canCheckIn: boolean;
  counts: Readonly<Record<QuestDayStatus, number>>;
  /** Weekly review waiting for the person; null when there is none. */
  review: PendingReview | null;
  /** XP of every program, for the header. */
  totalXp: number;
  /** Vices marked in the questionnaire: their quests show the relapse shadow when they enter rescue. */
  vices: readonly Vice[];
}

type LoadState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | ({ status: "ready" } & TodayData);

export type TodayQuests = LoadState & { selected: SelectedDate; reload(): void };

function countQuests(groups: readonly AnchorGroup[]): number {
  return groups.reduce((total, group) => total + group.quests.length, 0);
}

async function loadDay(date: LocalDate, today: LocalDate): Promise<TodayData | null> {
  const db = await openDatabase();
  const loaded = await loadProgramState(db);
  if (!loaded) return null;
  const { program, quests, weeks, completions } = loaded;
  const [skips, amounts, energy, totalXp, lastReviewedWeek, vices] = await Promise.all([
    new SkipRepository(db).listOn(program.id, date),
    new AmountRepository(db).listOn(program.id, date),
    new CheckinRepository(db).get(date),
    new XpRepository(db).total(),
    new ReviewRepository(db).getLastReviewedWeek(program.id),
    loadAnsweredVices(db),
  ]);
  const board = buildDayBoard({ program, quests, weeks, date, today, energy, completions, skips, amounts });
  const startsIn = daysUntilStart(program, today);
  const firstDay =
    startsIn > 0
      ? buildDayBoard({
          program,
          quests,
          weeks,
          date: program.startDate,
          today,
          energy: null,
          completions,
          skips: [],
        })
      : null;
  return {
    programId: program.id,
    startsIn,
    firstDay,
    bounds: { start: program.startDate, end: program.endDate },
    board,
    summary: programSummary({ program, quests, weeks, completions, today, totalXp }),
    energy,
    editable: isEditableDay(board.access),
    canCheckIn: canCheckIn(board.access),
    counts: {
      todo: countQuests(board.todo),
      done: countQuests(board.done),
      skipped: countQuests(board.skipped),
    },
    review: pendingReview({ program, weeks, quests, today, lastReviewedWeek }),
    totalXp,
    vices,
  };
}

/** The selected day of the program, read again when the screen gains focus, the day changes or `reload` runs. */
export function useTodayQuests(today: LocalDate): TodayQuests {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const selected = useSelectedDate(today, state.status === "ready" ? state.bounds : null);
  const latestRequest = useRef(0);
  const date = selected.date;

  // Only the latest read lands: switching days quickly must not show an older day's answer.
  const load = useCallback(() => {
    const request = ++latestRequest.current;
    loadDay(date, today).then(
      (data) => {
        if (request !== latestRequest.current) return;
        setState(data ? { status: "ready", ...data } : { status: "no_program" });
      },
      (error: unknown) => {
        if (request !== latestRequest.current) return;
        setState({ status: "error", errorCode: toErrorCode(error) });
      },
    );
  }, [date, today]);

  useFocusEffect(load);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    load();
  }, [load]);

  return { ...state, selected, reload: state.status === "error" ? retry : load };
}
