import type { DbAdapter } from "@/data/adapter";
import { CompletionRepository, type StoredCompletion } from "@/data/repositories/CompletionRepository";
import {
  ProgramRepository,
  type StoredPlanWeek,
  type StoredProgram,
  type StoredQuestState,
} from "@/data/repositories/ProgramRepository";

export interface LoadedProgram {
  program: StoredProgram;
  quests: StoredQuestState[];
  weeks: StoredPlanWeek[];
  /** Every completion of the program, from Day 1 to Day 66. */
  completions: StoredCompletion[];
}

/** The latest program with what the engine needs to build a day; null before the onboarding is confirmed. */
export async function loadProgramState(db: DbAdapter): Promise<LoadedProgram | null> {
  const programs = new ProgramRepository(db);
  const program = await programs.getLatest();
  if (!program) return null;
  const [quests, weeks, completions] = await Promise.all([
    programs.getQuestStates(program.id),
    programs.getWeeks(program.id),
    new CompletionRepository(db).listBetween(program.id, program.startDate, program.endDate),
  ]);
  return { program, quests, weeks, completions };
}
