import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { questHistory } from "@/engine/insight";
import { goalDisplay } from "@/engine/progression";
import type { CalendarMonth, GoalDisplay, LocalDate, QuestHistory, QuestId } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { loadProgramState } from "../today/loadProgramState";

const MONTH_LENGTH = "YYYY-MM".length;

export interface QuestHistoryData {
  questId: QuestId;
  history: QuestHistory;
  goalDisplay: GoalDisplay;
  /** Index in `history.months` of the month shown first: today's, or the nearest end of the program. */
  initialMonth: number;
}

type QuestHistoryState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "not_found" }
  | ({ status: "ready" } & QuestHistoryData);

export type QuestHistoryScreen = QuestHistoryState & { reload(): void };

function initialMonth(months: readonly CalendarMonth[], today: LocalDate): number {
  const current = today.slice(0, MONTH_LENGTH);
  const index = months.findIndex((month) => month.month === current);
  if (index >= 0) return index;
  const first = months[0];
  return first && current < first.month ? 0 : Math.max(0, months.length - 1);
}

async function loadHistory(questId: string, today: LocalDate): Promise<QuestHistoryData | null> {
  const db = await openDatabase();
  const loaded = await loadProgramState(db);
  const quest = loaded?.quests.find((candidate) => candidate.questId === questId);
  if (!loaded || !quest) return null;
  const history = questHistory({
    program: loaded.program,
    quests: loaded.quests,
    weeks: loaded.weeks,
    completions: loaded.completions,
    today,
    questId: quest.questId,
  });
  return {
    questId: quest.questId,
    history,
    goalDisplay: goalDisplay(quest.goal),
    initialMonth: initialMonth(history.months, today),
  };
}

/** A quest's whole program, read again when the screen gains focus, the day changes or `reload` runs. */
export function useQuestHistory(questId: string, today: LocalDate): QuestHistoryScreen {
  const [state, setState] = useState<QuestHistoryState>({ status: "loading" });
  const latestRequest = useRef(0);

  const load = useCallback(() => {
    const request = ++latestRequest.current;
    loadHistory(questId, today).then(
      (data) => {
        if (request !== latestRequest.current) return;
        setState(data ? { status: "ready", ...data } : { status: "not_found" });
      },
      (error: unknown) => {
        if (request !== latestRequest.current) return;
        setState({ status: "error", errorCode: toErrorCode(error) });
      },
    );
  }, [questId, today]);

  useFocusEffect(load);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    load();
  }, [load]);

  return { ...state, reload: state.status === "error" ? retry : load };
}
