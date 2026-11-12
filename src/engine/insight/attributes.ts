import { validateProgramState } from "../progression/day";
import { validateLocalDate } from "../progression/validate";
import { programWeekOf, weekInForce } from "../progression/weeks";
import type { AttributeInsight, AttributeScores } from "../types";
import { currentAttributes, projectDay66Attributes } from "../xp/attributes";
import type { InsightInput } from "./rates";

const FIRST_WEEK = 1;

export interface AttributeInsightInput extends InsightInput {
  day1: AttributeScores;
}

/**
 * Day 1, today and the Day 66 projection with the plan in force today (week 1 before Day 1); no projection once
 * Day 66 is over.
 */
export function attributeInsight(input: AttributeInsightInput): AttributeInsight {
  validateProgramState(input);
  validateLocalDate(input.today);
  const current = currentAttributes(input.day1, input.completions);
  if (input.today > input.program.endDate) return { day1: input.day1, current, projection: null };
  const week = weekInForce(
    input.weeks,
    Math.max(FIRST_WEEK, programWeekOf(input.program.startDate, input.today)),
  );
  const projection = week
    ? projectDay66Attributes({
        program: input.program,
        day1: input.day1,
        completions: input.completions,
        week,
        quests: input.quests,
        fromDate: input.today,
      })
    : current;
  return { day1: input.day1, current, projection };
}
