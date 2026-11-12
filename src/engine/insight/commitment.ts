import { COMMITMENT_MIN_RATE } from "../constants";
import { ratePercent } from "../progression/cards";
import type { CommitmentProgress } from "../types";
import { completionHistory, type InsightInput } from "./rates";

const PERCENT = 100;

/**
 * Share of the plan done over the closed days, against the commitment's target. Compares the exact ratio, not
 * the rounded-down percent, so 7 of 10 meets 70%.
 */
export function commitmentProgress(input: InsightInput): CommitmentProgress {
  const { weeks } = completionHistory(input);
  const done = weeks.reduce((sum, week) => sum + week.done, 0);
  const scheduled = weeks.reduce((sum, week) => sum + week.scheduled, 0);
  return {
    done,
    scheduled,
    percent: ratePercent(done, scheduled),
    targetPercent: Math.round(COMMITMENT_MIN_RATE * PERCENT),
    meetsTarget: scheduled === 0 ? null : done / scheduled >= COMMITMENT_MIN_RATE,
    finished: input.today > input.program.endDate,
    endDate: input.program.endDate,
  };
}
