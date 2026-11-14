import { addDays } from "../calendar";
import { ATTRIBUTE_POINTS_PER_COMPLETION } from "../constants";
import { isDoneOn } from "../progression/day";
import { catalogQuest, validateLocalDate, validateProgram } from "../progression/validate";
import { dayOffsetOf } from "../progression/weeks";
import type {
  Attribute,
  AttributeScores,
  CompletionRecord,
  LocalDate,
  ProgramInfo,
  ProgramQuest,
  QuestId,
  WeekPlan,
} from "../types";

function addCompletions(scores: AttributeScores, questIds: readonly QuestId[]): AttributeScores {
  const next: Record<Attribute, number> = { ...scores };
  for (const questId of questIds) {
    for (const attribute of catalogQuest(questId).attributes)
      next[attribute] += ATTRIBUTE_POINTS_PER_COMPLETION;
  }
  return next;
}

export function currentAttributes(
  day1: AttributeScores,
  completions: readonly CompletionRecord[],
): AttributeScores {
  return addCompletions(
    day1,
    completions.map((completion) => completion.questId),
  );
}

/** Day 1 of a cycle: the profile's Day 1 plus every completion of the earlier cycles of the same profile. */
export function cycleDay1Attributes(
  profileDay1: AttributeScores,
  earlierCompletions: readonly CompletionRecord[],
): AttributeScores {
  return currentAttributes(profileDay1, earlierCompletions);
}

export interface Day66ProjectionInput {
  program: ProgramInfo;
  day1: AttributeScores;
  completions: readonly CompletionRecord[];
  /** Week in force; its days repeat until Day 66. */
  week: WeekPlan;
  quests: readonly ProgramQuest[];
  fromDate: LocalDate;
}

/** Day 1 attributes plus every completion so far plus every remaining scheduled day of active quests, at 100%. */
export function projectDay66Attributes(input: Day66ProjectionInput): AttributeScores {
  validateProgram(input.program);
  validateLocalDate(input.fromDate);
  const active = new Set(
    input.quests.filter((quest) => quest.status === "active").map((quest) => quest.questId),
  );
  const planned: QuestId[] = [];
  let first = input.fromDate;
  if (first < input.program.startDate) first = input.program.startDate;
  for (let date = first; date <= input.program.endDate; date = addDays(date, 1)) {
    const offset = dayOffsetOf(input.program, date);
    for (const item of input.week.items) {
      if (!active.has(item.questId) || !item.days.includes(offset)) continue;
      if (!isDoneOn(input.completions, item.questId, date)) planned.push(item.questId);
    }
  }
  return addCompletions(currentAttributes(input.day1, input.completions), planned);
}
