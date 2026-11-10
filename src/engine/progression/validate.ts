import { isLocalDate } from "../calendar";
import { QUEST_CATALOG } from "../catalog";
import { AUTOMATICITY_MAX, AUTOMATICITY_MIN, LIKING_MAX, LIKING_MIN } from "../constants";
import { EngineError, type InvalidProgressInputField } from "../errors";
import type { LocalDate, ProgramInfo, Quest, QuestId, QuestNotes } from "../types";

export function invalidProgress(field: InvalidProgressInputField): EngineError {
  return new EngineError("INVALID_PROGRESS_INPUT", { field });
}

export function validateLocalDate(date: LocalDate): void {
  if (!isLocalDate(date)) throw invalidProgress("date");
}

export function validateProgram(program: ProgramInfo): void {
  validateLocalDate(program.startDate);
  validateLocalDate(program.endDate);
  if (program.endDate < program.startDate) throw invalidProgress("date");
}

export function catalogQuest(id: QuestId): Quest {
  const quest = QUEST_CATALOG.find((candidate) => candidate.id === id);
  if (!quest) throw invalidProgress("quest");
  return quest;
}

function inScale(value: number | null, min: number, max: number): boolean {
  return value === null || (Number.isInteger(value) && value >= min && value <= max);
}

export function validateNotes(notes: QuestNotes): void {
  if (!inScale(notes.automaticity, AUTOMATICITY_MIN, AUTOMATICITY_MAX)) throw invalidProgress("automaticity");
  if (!inScale(notes.liking, LIKING_MIN, LIKING_MAX)) throw invalidProgress("liking");
}

export function validateSleepHours(hours: number | null): void {
  if (hours !== null && !(Number.isFinite(hours) && hours >= 0)) throw invalidProgress("sleepHours");
}
