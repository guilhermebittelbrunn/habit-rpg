import { useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AmountRepository } from "@/data/repositories/AmountRepository";
import { CheckinRepository } from "@/data/repositories/CheckinRepository";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import { SessionRepository } from "@/data/repositories/SessionRepository";
import { SkipRepository } from "@/data/repositories/SkipRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { amountStepOf, planAmountChange, planSessionLog, requireEditableQuest } from "@/engine/progression";
import type { LocalDate, QuestId, SessionEntry, SkipReason } from "@/engine/types";
import { planCompletion, planUndo } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { haptics } from "@/ui/haptics";
import { useReducedMotion } from "@/ui/motion";
import { XP_RISE_DURATION_MS } from "@/ui/tokens";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { celebrateCompletion } from "../celebrations/celebrateCompletion";
import { requestReminderSync } from "../reminders/syncReminders";
import { type LoadedProgram, loadProgramState } from "./loadProgramState";

export type QuestSaved =
  | { kind: "complete"; questId: QuestId; xp: number }
  | { kind: "undo" | "skip" | "unskip"; questId: QuestId }
  /** Only the day's amount changed, or the tap had nothing to write. */
  | { kind: "amount"; questId: QuestId }
  /** Only the day's session record changed. */
  | { kind: "session"; questId: QuestId };

export interface QuestActions {
  /** Quest whose action is being saved. */
  pendingQuestId: QuestId | null;
  isSaving: boolean;
  errorCode: ErrorCode | null;
  complete(questId: QuestId, date: LocalDate): Promise<void>;
  /** For quests done in steps, removes the last step; the completion goes when the amount falls below the goal. */
  undo(questId: QuestId, date: LocalDate): Promise<void>;
  /** One more step of a quest done in steps; the step that reaches the day's goal completes it. */
  addAmount(questId: QuestId, date: LocalDate): Promise<void>;
  removeAmount(questId: QuestId, date: LocalDate): Promise<void>;
  skip(questId: QuestId, date: LocalDate, reason: SkipReason | null): Promise<void>;
  unskip(questId: QuestId, date: LocalDate): Promise<void>;
  /** Records the day's session: one that reaches the goal completes the quest, one that falls short undoes it. */
  logSession(questId: QuestId, date: LocalDate, entry: SessionEntry): Promise<void>;
  clearError(): void;
}

/** What a completion or an undo writes beside it, in the same transaction. */
interface WrittenWith {
  amount?: number;
  session?: SessionEntry;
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
export function useQuestActions(onSaved: (saved: QuestSaved) => void): QuestActions {
  const reducedMotion = useReducedMotion();
  const [pendingQuestId, setPendingQuestId] = useState<QuestId | null>(null);
  const [errorCode, setErrorCode] = useState<ErrorCode | null>(null);
  const savingRef = useRef(false);

  async function run(questId: QuestId, work: (context: ActionContext) => Promise<QuestSaved>): Promise<void> {
    if (savingRef.current) return;
    savingRef.current = true;
    setPendingQuestId(questId);
    setErrorCode(null);
    try {
      const now = new Date();
      const db = await openDatabase();
      const loaded = await loadProgramState(db);
      if (!loaded) throw new Error("No program to change");
      const saved = await work({ ...loaded, db, now, today: toLocalDate(now) });
      // The tap lands with the check's pop and the rising XP, whichever control completed the quest.
      if (saved.kind === "complete") haptics.light();
      onSaved(saved);
      void requestReminderSync();
    } catch (error) {
      haptics.error();
      setErrorCode(toErrorCode(error));
    } finally {
      savingRef.current = false;
      setPendingQuestId(null);
    }
  }

  async function completeQuest(
    { db, now, today, program, quests, weeks, completions }: ActionContext,
    questId: QuestId,
    date: LocalDate,
    written: WrittenWith = {},
  ): Promise<QuestSaved> {
    const completionRepository = new CompletionRepository(db);
    const xpRepository = new XpRepository(db);
    const [energy, priorCompletions, paidMilestones, totalXpBefore] = await Promise.all([
      new CheckinRepository(db).get(date),
      completionRepository.countBefore(questId, date),
      xpRepository.paidMilestonesBefore(program.id, date),
      // Only the celebration needs the total before; without it the quest still completes.
      xpRepository.total().catch(() => null),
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
        ...written,
      },
      now,
    );
    if (totalXpBefore !== null) {
      await celebrateCompletion({
        db,
        now,
        date,
        today,
        questId,
        minimal: plan.minimal,
        program,
        quests,
        weeks,
        completions,
        totalXpBefore,
        delayMs: reducedMotion ? 0 : XP_RISE_DURATION_MS,
      });
    }
    const xp = plan.questXp.reduce((sum, entry) => sum + entry.amount, 0);
    return { kind: "complete", questId, xp };
  }

  async function undoQuest(
    { db, now, today, program, quests, weeks, completions }: ActionContext,
    questId: QuestId,
    date: LocalDate,
    written: WrittenWith = {},
  ): Promise<QuestSaved> {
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
        ...written,
      },
      now,
    );
    return { kind: "undo", questId };
  }

  async function changeAmount(
    context: ActionContext,
    questId: QuestId,
    date: LocalDate,
    direction: "add" | "remove",
  ): Promise<QuestSaved> {
    const { db, now, today, program, quests, weeks, completions } = context;
    const amountRepository = new AmountRepository(db);
    const [energy, recorded] = await Promise.all([
      new CheckinRepository(db).get(date),
      amountRepository.listOn(program.id, date),
    ]);
    const current = recorded.find((record) => record.questId === questId)?.amount ?? 0;
    const change = planAmountChange({
      program,
      quests,
      weeks,
      questId,
      date,
      today,
      energy,
      current,
      completions,
      direction,
    });
    switch (change.kind) {
      case "complete":
        return completeQuest(context, questId, date, { amount: change.amount });
      case "undo":
        return undoQuest(context, questId, date, { amount: change.amount });
      case "set":
        await amountRepository.set({ programId: program.id, questId, date, amount: change.amount }, now);
        return { kind: "amount", questId };
      case "unchanged":
        return { kind: "amount", questId };
    }
  }

  async function changeSession(
    context: ActionContext,
    questId: QuestId,
    date: LocalDate,
    entry: SessionEntry,
  ): Promise<QuestSaved> {
    const { db, now, today, program, quests, weeks, completions } = context;
    const energy = await new CheckinRepository(db).get(date);
    const change = planSessionLog({
      program,
      quests,
      weeks,
      questId,
      date,
      today,
      energy,
      completions,
      entry,
    });
    switch (change.kind) {
      case "complete":
        return completeQuest(context, questId, date, { session: entry });
      case "undo":
        return undoQuest(context, questId, date, { session: entry });
      case "set":
        await new SessionRepository(db).set({ programId: program.id, questId, date, entry }, now);
        return { kind: "session", questId };
    }
  }

  const complete = (questId: QuestId, date: LocalDate) =>
    run(questId, (context) => completeQuest(context, questId, date));

  const undo = (questId: QuestId, date: LocalDate) =>
    run(questId, (context) =>
      amountStepOf(questId) === null
        ? undoQuest(context, questId, date)
        : changeAmount(context, questId, date, "remove"),
    );

  const addAmount = (questId: QuestId, date: LocalDate) =>
    run(questId, (context) => changeAmount(context, questId, date, "add"));

  const removeAmount = (questId: QuestId, date: LocalDate) =>
    run(questId, (context) => changeAmount(context, questId, date, "remove"));

  const skip = (questId: QuestId, date: LocalDate, reason: SkipReason | null) =>
    run(questId, async ({ db, now, today, program, quests }) => {
      requireEditableQuest({ program, quests, today, date, questId });
      await new SkipRepository(db).skip({ programId: program.id, questId, date, reason }, now);
      return { kind: "skip", questId };
    });

  const unskip = (questId: QuestId, date: LocalDate) =>
    run(questId, async ({ db, today, program, quests }) => {
      requireEditableQuest({ program, quests, today, date, questId });
      await new SkipRepository(db).unskip(program.id, questId, date);
      return { kind: "unskip", questId };
    });

  return {
    pendingQuestId,
    isSaving: pendingQuestId !== null,
    errorCode,
    complete,
    undo,
    addAmount,
    removeAmount,
    skip,
    unskip,
    logSession: (questId: QuestId, date: LocalDate, entry: SessionEntry) =>
      run(questId, (context) => changeSession(context, questId, date, entry)),
    clearError: () => setErrorCode(null),
  };
}
