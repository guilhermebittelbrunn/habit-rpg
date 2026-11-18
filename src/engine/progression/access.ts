import { daysBetween } from "../calendar";
import { EDITABLE_PAST_DAYS, REVIEW_CLOSED_STATUSES } from "../constants";
import type { DayAccess, Energy, LocalDate, ProgramInfo, ProgramQuest, QuestId } from "../types";
import { programQuestOf } from "./day";
import { invalidProgress, validateLocalDate, validateProgram } from "./validate";
import { isInProgram } from "./weeks";

/** What can be done on a day of the program, seen from today. */
export function dayAccess(program: ProgramInfo, today: LocalDate, date: LocalDate): DayAccess {
  validateProgram(program);
  validateLocalDate(today);
  validateLocalDate(date);
  if (!isInProgram(program, date)) return "outside";
  const daysAgo = daysBetween(date, today);
  if (daysAgo === 0) return "today";
  if (daysAgo < 0) return "future";
  return daysAgo <= EDITABLE_PAST_DAYS ? "yesterday" : "past";
}

/** Completing, undoing and skipping are open on today and yesterday only. */
export function isEditableDay(access: DayAccess): boolean {
  return access === "today" || access === "yesterday";
}

export function canCheckIn(access: DayAccess): boolean {
  return access === "today";
}

export interface CheckinPromptInput {
  access: DayAccess;
  /** Energy checked in on the day. */
  energy: Energy | null;
  /** Last day the check-in was offered on its own; null when never. */
  promptedOn: LocalDate | null;
  today: LocalDate;
  /** Quests still to do on the day. */
  todoCount: number;
}

/**
 * The check-in opens on its own once a day, on the first visit to today while it is still unanswered. Without a
 * quest left to do the answer changes nothing, so it stays closed.
 */
export function checkinPromptDue(input: CheckinPromptInput): boolean {
  validateLocalDate(input.today);
  return (
    canCheckIn(input.access) &&
    input.energy === null &&
    input.promptedOn !== input.today &&
    input.todoCount > 0
  );
}

/** Throws `INVALID_PROGRESS_INPUT` on `date` when the day no longer accepts changes, as at midnight. */
export function requireEditableDay(program: ProgramInfo, today: LocalDate, date: LocalDate): void {
  if (!isEditableDay(dayAccess(program, today, date))) throw invalidProgress("date");
}

/** A status only leaves `active` when a review is saved, so a paused or removed quest is past that review. */
export function isClosedByReview(quest: ProgramQuest): boolean {
  return REVIEW_CLOSED_STATUSES.includes(quest.status);
}

export interface QuestEditInput {
  program: ProgramInfo;
  quests: readonly ProgramQuest[];
  today: LocalDate;
  date: LocalDate;
  questId: QuestId;
}

/**
 * Throws `INVALID_PROGRESS_INPUT` on `date` when the day no longer accepts changes, then on `quest` when a review
 * took the quest out of the plan, even on the last day of the reviewed week while it is still yesterday.
 */
export function requireEditableQuest(input: QuestEditInput): void {
  requireEditableDay(input.program, input.today, input.date);
  if (isClosedByReview(programQuestOf(input.quests, input.questId))) throw invalidProgress("quest");
}
