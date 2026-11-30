import { RADAR_MAX_SIZE, SCREEN_GUTTER, space } from "@/ui/tokens";

/** Radar width inside a card: the window minus the screen and card paddings, capped like the onboarding radar. */
export function radarSize(windowWidth: number): number {
  return Math.min(windowWidth - 2 * SCREEN_GUTTER - 2 * space[4], RADAR_MAX_SIZE);
}
