/**
 * Height of a day's bar: empty when nothing was scheduled; otherwise its share of the chart, never below
 * `minHeight`, so a day with 0% (or today, just started) still shows a sliver apart from an empty day.
 */
export function barHeight(ratio: number | null, chartHeight: number, minHeight: number): number {
  if (ratio === null || !Number.isFinite(ratio)) return 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  return Math.max(minHeight, clamped * chartHeight);
}
