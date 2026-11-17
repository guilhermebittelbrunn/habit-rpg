import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { attributeInsight, commitmentProgress, dailyConsistency, weekBreakdown } from "@/engine/insight";
import { programDayNumber, programPhase } from "@/engine/progression";
import type {
  AttributeInsight,
  CommitmentProgress,
  DailyConsistency,
  LocalDate,
  QuestId,
  WeekBreakdown,
} from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { loadDay1Attributes } from "../app/loadDay1Attributes";
import { toErrorCode } from "../app/toErrorCode";
import { type JourneyData, journeyData } from "../journey/loadJourney";
import type { ProgramDay } from "../milestones/useMilestoneText";
import { loadProgramState } from "../today/loadProgramState";
import { attributeScale } from "./attributeScale";

export interface InsightData {
  /** Program day and phase of today. */
  day: ProgramDay;
  /** Region of today on the 66-day journey. */
  journey: JourneyData;
  /** null when the 66-day commitment was not signed. */
  commitment: CommitmentProgress | null;
  attributes: AttributeInsight;
  /** Outer ring of the attribute radar. */
  attributeMax: number;
  consistency: DailyConsistency;
  /** null on Day 1, before any day is over. */
  week: WeekBreakdown | null;
  /** Program quests in plan order, each one linking to its history. */
  questIds: readonly QuestId[];
}

type InsightState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | ({ status: "ready" } & InsightData);

export type Insight = InsightState & { reload(): void };

async function loadInsight(today: LocalDate): Promise<InsightData | null> {
  const db = await openDatabase();
  const [loaded, stored, totalXp] = await Promise.all([
    loadProgramState(db),
    new ProfileRepository(db).getLatest(),
    new XpRepository(db).total(),
  ]);
  if (!loaded || !stored) return null;
  const state = {
    program: loaded.program,
    weeks: loaded.weeks,
    quests: loaded.quests,
    completions: loaded.completions,
    today,
  };
  const day1 = await loadDay1Attributes(db, loaded.program.id, stored.profile.day1Attributes);
  const attributes = attributeInsight({ ...state, day1 });
  const dayNumber = programDayNumber(loaded.program.startDate, today);
  return {
    day: { dayNumber, phase: programPhase(dayNumber) },
    journey: journeyData(loaded.program.startDate, today, totalXp),
    commitment: loaded.program.commitmentSignedAt === null ? null : commitmentProgress(state),
    attributes,
    attributeMax: attributeScale(attributes),
    consistency: dailyConsistency(state),
    week: weekBreakdown(state),
    questIds: loaded.quests.map((quest) => quest.questId),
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
