import { RADAR_MAX_SIZE, space } from "@/ui/tokens";

/** Radar width inside a card: the window minus the screen and card paddings, capped like the onboarding radar. */
export function radarSize(windowWidth: number): number {
  return Math.min(windowWidth - 4 * space[4], RADAR_MAX_SIZE);
}
