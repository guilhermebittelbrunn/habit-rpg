import type { FigureCrop } from "@/ui/components/CharacterFigure";
import type { SceneFocus } from "@/ui/sceneFrame";
import { space, WELCOME_FIGURE_MAX_HEIGHT, WELCOME_FIGURE_MIN_HEIGHT } from "@/ui/tokens";
import { EXTRA_ART, pickScene, questScene, type SceneSource } from "../illustrations/scenes";

/** Morning light behind the welcome; the scene's sun sits right of center. */
export const WELCOME_SKY_FOCUS: SceneFocus = { x: 0.62, y: 0.5 };

const SHEET_SIDE = 567;

/** First full body of the character sheet: a 160 × 500 box over the sheet drawn 567 wide. */
export const WELCOME_FIGURE_CROP: FigureCrop = {
  x: -11 / SHEET_SIDE,
  y: 28 / SHEET_SIDE,
  width: 160 / SHEET_SIDE,
  height: 500 / SHEET_SIDE,
};

export function welcomeSky(): SceneSource {
  return questScene("morning_sunlight");
}

export function welcomeFigure(): SceneSource {
  return pickScene(EXTRA_ART, "character_sheet");
}

/** Fits the figure in the free space above the text, with a margin on top; 0 hides it when it would be too small. */
export function welcomeFigureHeight(areaHeight: number): number {
  const height = Math.min(WELCOME_FIGURE_MAX_HEIGHT, areaHeight - space[4]);
  return height < WELCOME_FIGURE_MIN_HEIGHT ? 0 : height;
}
