import { PROGRAM_DAYS } from "../constants";
import { goalDisplay } from "../progression/board";
import { validateProgramState } from "../progression/day";
import { validateLocalDate } from "../progression/validate";
import { isInProgram, lastWeekNumber, weekInForce } from "../progression/weeks";
import type { CommitmentProgress, FormedHabit, GoalDisplay, LocalDate, QuestId } from "../types";
import { levelForXp } from "../xp/level";
import { commitmentProgress } from "./commitment";
import { formedHabits } from "./formed";
import type { InsightInput } from "./rates";

export interface ContinuingQuest {
  questId: QuestId;
  goalDisplay: GoalDisplay;
  /** Goal of the last week in force; null for yes/no quests. */
  goal: number | null;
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
  /** Quests still active at the end, in plan order. */
  inProgress: readonly ContinuingQuest[];
}

export interface CycleSummaryInput extends InsightInput {
  /** XP of every program. */
  totalXp: number;
  commitmentSigned: boolean;
}

/**
 * What the end of the cycle shows. Paused and removed quests left the plan by choice, so only the quests still
 * active carry on, with the goal and frequency of the last week in force.
 */
export function cycleSummary(input: CycleSummaryInput): CycleSummary {
  validateProgramState(input);
  validateLocalDate(input.today);
  const { program } = input;
  const lastWeek = weekInForce(input.weeks, lastWeekNumber(program));
  return {
    endDate: program.endDate,
    totalDays: PROGRAM_DAYS,
    level: levelForXp(input.totalXp),
    done: input.completions.filter((completion) => isInProgram(program, completion.date)).length,
    formed: formedHabits(input.quests),
    commitment: input.commitmentSigned ? commitmentProgress(input) : null,
    inProgress: input.quests.flatMap((quest) => {
      if (quest.status !== "active") return [];
      const item = lastWeek?.items.find((candidate) => candidate.questId === quest.questId);
      if (!item) return [];
      return [
        {
          questId: quest.questId,
          goalDisplay: goalDisplay(quest.goal),
          goal: item.goal,
          frequency: item.frequency,
        },
      ];
    }),
  };
}
