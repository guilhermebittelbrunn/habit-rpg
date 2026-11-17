import {
  PILLAR_SCALE,
  SCORE_WEIGHT_MATCH,
  SCORE_WEIGHT_NEW_ATTRIBUTE,
  SCORE_WEIGHT_PILLAR_GAP,
} from "../constants";
import type { Attribute, Pillar, Profile, Quest } from "../types";

export interface ScoreContext {
  profile: Profile;
  /** Pillars of the areas picked in A2. */
  areaPillars: ReadonlySet<Pillar>;
  /** Attributes already trained by the quests chosen so far, without the universal base (`coveredAttributes`). */
  covered: ReadonlySet<Attribute>;
}

export function scoreQuest(quest: Quest, context: ScoreContext): number {
  const matches = quest.pillar === context.profile.focus || context.areaPillars.has(quest.pillar) ? 1 : 0;
  const pillarGap = (PILLAR_SCALE - context.profile.pillars[quest.pillar]) / PILLAR_SCALE;
  const addsAttribute = quest.attributes.some((attribute) => !context.covered.has(attribute)) ? 1 : 0;
  return (
    SCORE_WEIGHT_MATCH * matches +
    SCORE_WEIGHT_PILLAR_GAP * pillarGap +
    SCORE_WEIGHT_NEW_ATTRIBUTE * addsAttribute
  );
}
