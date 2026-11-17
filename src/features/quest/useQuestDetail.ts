import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AmountRepository } from "@/data/repositories/AmountRepository";
import { CheckinRepository } from "@/data/repositories/CheckinRepository";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import { SessionRepository } from "@/data/repositories/SessionRepository";
import { SkipRepository } from "@/data/repositories/SkipRepository";
import { isLocalDate } from "@/engine/calendar";
import { questDetail } from "@/engine/insight";
import { isEditableDay } from "@/engine/progression";
import type { LocalDate, QuestDetail, ViceShadow } from "@/engine/types";
import { viceShadow } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { loadAnsweredVices } from "../shadows/loadAnsweredVices";
import { loadProgramState } from "../today/loadProgramState";
import { type RelativeDay, relativeDay } from "../today/useSelectedDate";

export interface QuestDetailData {
  detail: QuestDetail;
  /** Completing, undoing and skipping are open on the date. */
  editable: boolean;
  date: LocalDate;
  relative: RelativeDay | null;
  /** The shadow of a vice quest, as of today; null for any other quest. */
  shadow: ViceShadow | null;
}

type QuestDetailState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "not_found" }
  | ({ status: "ready" } & QuestDetailData);

export type QuestDetailScreen = QuestDetailState & { reload(): void };

async function loadDetail(questId: string, date: string, today: LocalDate): Promise<QuestDetailData | null> {
  if (!isLocalDate(date)) return null;
  const db = await openDatabase();
  const loaded = await loadProgramState(db);
  const quest = loaded?.quests.find((candidate) => candidate.questId === questId);
  if (!loaded || !quest) return null;
  const { program, quests, weeks, completions } = loaded;
  const [skips, amounts, sessions, energy, priorCompletions, vices] = await Promise.all([
    new SkipRepository(db).listOn(program.id, date),
    new AmountRepository(db).listOn(program.id, date),
    new SessionRepository(db).listOn(program.id, date),
    new CheckinRepository(db).get(date),
    new CompletionRepository(db).countBefore(quest.questId, date),
    loadAnsweredVices(db),
  ]);
  const detail = questDetail({
    program,
    quests,
    weeks,
    completions,
    skips,
    amounts,
    energy,
    date,
    today,
    questId: quest.questId,
    priorCompletions,
    sessions,
  });
  return {
    detail,
    editable: isEditableDay(detail.access),
    date,
    relative: relativeDay(date, today),
    shadow: viceShadow({ program, weeks, quest, completions, vices, today }),
  };
}

/**
 * One quest on one day, read again when the screen gains focus, the day changes or `reload` runs. `questId` and
 * `date` come from the URL as plain strings; a quest outside the program or a malformed date is not found.
 */
export function useQuestDetail(
  questId: string,
  date: string | undefined,
  today: LocalDate,
): QuestDetailScreen {
  const [state, setState] = useState<QuestDetailState>({ status: "loading" });
  const latestRequest = useRef(0);
  const day = date ?? today;

  const load = useCallback(() => {
    const request = ++latestRequest.current;
    loadDetail(questId, day, today).then(
      (data) => {
        if (request !== latestRequest.current) return;
        setState(data ? { status: "ready", ...data } : { status: "not_found" });
      },
      (error: unknown) => {
        if (request !== latestRequest.current) return;
        setState({ status: "error", errorCode: toErrorCode(error) });
      },
    );
  }, [questId, day, today]);

  useFocusEffect(load);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    load();
  }, [load]);

  return { ...state, reload: state.status === "error" ? retry : load };
}
