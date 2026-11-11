import { ATTRIBUTES, type AttributeInsight } from "@/engine/types";
import { CHART_SCALE_STEP } from "@/ui/tokens";

// Attributes grow one point per completion with no ceiling, so the ring follows the largest value shown.
export function attributeScale({ day1, current, projection }: AttributeInsight): number {
  const values = [day1, current, projection].flatMap((scores) =>
    scores ? ATTRIBUTES.map((attribute) => scores[attribute]) : [],
  );
  return Math.max(CHART_SCALE_STEP, Math.ceil(Math.max(...values) / CHART_SCALE_STEP) * CHART_SCALE_STEP);
}
