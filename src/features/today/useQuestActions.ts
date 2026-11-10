import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { CheckinRepository } from "@/data/repositories/CheckinRepository";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import { SkipRepository } from "@/data/repositories/SkipRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { requireEditableDay } from "@/engine/progression";
import type { LocalDate, QuestId, SkipReason } from "@/engine/types";
import { planCompletion, planUndo } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { requestReminderSync } from "../reminders/syncReminders";
import { type LoadedProgram, loadProgramState } from "./loadProgramState";

export interface QuestActions {
  /** Quest whose action is being saved. */
  pendingQuestId: QuestId | null;
  isSaving: boolean;
  errorCode: ErrorCode | null;
  complete(questId: QuestId, date: LocalDate): Promise<void>;
  undo(questId: QuestId, date: LocalDate): Promise<void>;
  skip(questId: QuestId, date: LocalDate, reason: SkipReason | null): Promise<void>;
  unskip(questId: QuestId, date: LocalDate): Promise<void>;
  clearError(): void;
}

interface ActionContext extends LoadedProgram {
  db: Awaited<ReturnType<typeof openDatabase>>;
  now: Date;
  today: LocalDate;
}

/**
 * Writes for the quests of a day. One lock covers every action: the day bonus is computed from the completions
 * read inside it, so two writes at once would save a stale bonus. A tap while another write runs does nothing.
 */
export function useQuestActions(onSaved: () => void): QuestActions {
  const [pendingQuestId, setPendingQuestId] = useState<QuestId | null>(null);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function run(questId: QuestId, work: (context: ActionContext) => Promise<void>): Promise<void> {
    if (savingRef.current) return;
    savingRef.current = true;
    setPendingQuestId(questId);
    setErrorCode(null);
    try {
      const now = new Date();
      const db = await openDatabase();
      const loaded = await loadProgramState(db);
      if (!loaded) throw new Error("No program to change");
      await work({ ...loaded, db, now, today: toLocalDate(now) });
      onSaved();
      void requestReminderSync();
    } catch (error) {
      setErrorCode(toErrorCode(error));
    } finally {
      savingRef.current = false;
      setPendingQuestId(null);
    }
  }

  const complete = (questId: QuestId, date: LocalDate) =>
    run(questId, async ({ db, now, today, program, quests, weeks, completions }) => {
      const completionRepository = new CompletionRepository(db);
      const [energy, priorCompletions, paidMilestones] = await Promise.all([
        new CheckinRepository(db).get(date),
        completionRepository.countBefore(questId, date),
        new XpRepository(db).paidMilestonesBefore(program.id, date),
      ]);
      const plan = planCompletion({
        program,
        quests,
        weeks,
        questId,
        date,
        today,
        energy,
        completions,
        priorCompletions,
        paidMilestones,
      });
      const [edited, ...laterDays] = plan.days;
      await completionRepository.complete(
        {
          programId: program.id,
          questId,
          date,
          minimal: plan.minimal,
          questXp: plan.questXp,
          dayXp: edited?.entries ?? [],
          laterDays,
          laterQuestXp: plan.laterQuestXp,
        },
        now,
      );
    });

  const undo = (questId: QuestId, date: LocalDate) =>
    run(questId, async ({ db, now, today, program, quests, weeks, completions }) => {
      const completionRepository = new CompletionRepository(db);
      const [priorCompletions, paidMilestones] = await Promise.all([
        completionRepository.countBefore(questId, date),
        new XpRepository(db).paidMilestonesBefore(program.id, date),
      ]);
      const plan = planUndo({
        program,
        quests,
        weeks,
        questId,
        date,
        today,
        completions,
        priorCompletions,
        paidMilestones,
      });
      const [edited, ...laterDays] = plan.days;
      await completionRepository.undo(
        {
          programId: program.id,
          questId,
          date,
          dayXp: edited?.entries ?? [],
          laterDays,
          laterQuestXp: plan.laterQuestXp,
        },
        now,
      );
    });

  const skip = (questId: QuestId, date: LocalDate, reason: SkipReason | null) =>
    run(questId, async ({ db, now, today, program }) => {
      requireEditableDay(program, today, date);
      await new SkipRepository(db).skip({ programId: program.id, questId, date, reason }, now);
    });

  const unskip = (questId: QuestId, date: LocalDate) =>
    run(questId, async ({ db, today, program }) => {
      requireEditableDay(program, today, date);
      await new SkipRepository(db).unskip(program.id, questId, date);
    });

  return {
    pendingQuestId,
    isSaving: pendingQuestId !== null,
    errorCode,
    complete,
    undo,
    skip,
    unskip,
    clearError: () => setErrorCode(null),
  };
}
