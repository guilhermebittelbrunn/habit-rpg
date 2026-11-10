import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { attributeInsight, completionHistory, questCalendar } from "@/engine/insight";
import {
  ATTRIBUTES,
  type AttributeInsight,
  type CompletionHistory,
  type LocalDate,
  type Profile,
  type QuestCalendar,
  type QuestId,
} from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { CHART_SCALE_STEP } from "@/ui/tokens";
import { toErrorCode } from "../app/toErrorCode";
import { loadProgramState } from "../today/loadProgramState";

export interface InsightData {
  profile: Profile;
  attributes: AttributeInsight;
  /** Outer ring of the attribute radar. */
  attributeMax: number;
  history: CompletionHistory;
  /** Program quests in plan order, for the history picker. */
  questIds: readonly QuestId[];
  startDate: LocalDate;
  calendars: ReadonlyMap<QuestId, QuestCalendar>;
}

type InsightState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | ({ status: "ready" } & InsightData);

export type Insight = InsightState & { reload(): void };

// Attributes grow one point per completion with no ceiling, so the ring follows the largest value shown.
function attributeScale({ day1, current, projection }: AttributeInsight): number {
  const values = [day1, current, projection].flatMap((scores) =>
    scores ? ATTRIBUTES.map((attribute) => scores[attribute]) : [],
  );
  return Math.max(CHART_SCALE_STEP, Math.ceil(Math.max(...values) / CHART_SCALE_STEP) * CHART_SCALE_STEP);
}

async function loadInsight(today: LocalDate): Promise<InsightData | null> {
  const db = await openDatabase();
  const [loaded, stored] = await Promise.all([loadProgramState(db), new ProfileRepository(db).getLatest()]);
  if (!loaded || !stored) return null;
  const state = {
    program: loaded.program,
    weeks: loaded.weeks,
    quests: loaded.quests,
    completions: loaded.completions,
    today,
  };
  const attributes = attributeInsight({ ...state, day1: stored.profile.day1Attributes });
  return {
    profile: stored.profile,
    attributes,
    attributeMax: attributeScale(attributes),
    history: completionHistory(state),
    questIds: loaded.quests.map((quest) => quest.questId),
    startDate: loaded.program.startDate,
    calendars: new Map(
      loaded.quests.map(({ questId }) => [questId, questCalendar({ ...state, questId })] as const),
    ),
  };
}

/** Insight of the latest program, read again when the screen gains focus, the day changes or `reload` runs. */
export function useInsight(today: LocalDate): Insight {
  const [state, setState] = useState<InsightState>({ status: "loading" });
  const latestRequest = useRef(0);

  // Only the latest read lands: a slow read from before the day changed must not overwrite a newer one.
  const load = useCallback(() => {
    const request = ++latestRequest.current;
    loadInsight(today).then(
      (data) => {
        if (request !== latestRequest.current) return;
        setState(data ? { status: "ready", ...data } : { status: "no_program" });
      },
      (error: unknown) => {
        if (request !== latestRequest.current) return;
        setState({ status: "error", errorCode: toErrorCode(error) });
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
