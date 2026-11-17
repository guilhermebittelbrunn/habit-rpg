import { PROGRAM_DAYS } from "../constants";
import { goalDisplay } from "../progression/board";
import { validateProgramState } from "../progression/day";
import { continuingQuests } from "../progression/nextCycle";
import { weekSession } from "../progression/ramp";
import { validateLocalDate } from "../progression/validate";
import { isInProgram } from "../progression/weeks";
import type { CommitmentProgress, FormedHabit, GoalDisplay, LocalDate, QuestId, SessionGoal } from "../types";
import { levelForXp } from "../xp/level";
import { commitmentProgress } from "./commitment";
import { formedHabits } from "./formed";
import type { InsightInput } from "./rates";

export interface ContinuingQuest {
  questId: QuestId;
  goalDisplay: GoalDisplay;
  /** Goal of the last week in force; null for yes/no quests. */
  goal: number | null;
  /** Session of the last week in force; null for quests without a session goal. */
  session: SessionGoal | null;
  frequency: number;
}

export interface CycleSummary {
  endDate: LocalDate;
  totalDays: number;
  level: number;
  /** Completions of the program, minimal ones included. */
  done: number;
  /** Habits formed in this program, by graduation date. */
  formed: readonly FormedHabit[];
  /** null when the commitment was not signed. */
  commitment: CommitmentProgress | null;
  /** Quests still active at the end, in plan order: the ones the next cycle carries on. */
  inProgress: readonly ContinuingQuest[];
}

export interface CycleSummaryInput extends InsightInput {
  /** XP of every program. */
  totalXp: number;
  commitmentSigned: boolean;
}

/** What the end of the cycle shows; the quests in progress carry the goal and frequency of the last week in force. */
export function cycleSummary(input: CycleSummaryInput): CycleSummary {
  validateProgramState(input);
  validateLocalDate(input.today);
  const { program } = input;
  return {
    endDate: program.endDate,
    totalDays: PROGRAM_DAYS,
    level: levelForXp(input.totalXp),
    done: input.completions.filter((completion) => isInProgram(program, completion.date)).length,
    formed: formedHabits(input.quests),
    commitment: input.commitmentSigned ? commitmentProgress(input) : null,
    inProgress: continuingQuests(input).map(({ quest, item }) => ({
      questId: quest.questId,
      goalDisplay: goalDisplay(quest.goal),
      goal: item.goal,
      session: weekSession(quest.goal, item.rampSteps, false, null),
      frequency: item.frequency,
    })),
  };
}
