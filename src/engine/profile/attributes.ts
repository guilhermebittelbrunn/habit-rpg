import {
  ATTRIBUTE_BASE,
  ATTRIBUTE_PILLAR_DIVISOR,
  ATTRIBUTE_SOURCE_PILLARS,
  PILLAR_START,
} from "../constants";
import { ATTRIBUTES, type Attribute, type AttributeScores, type PillarScores } from "../types";

/** Exact average and formula first, one Math.round at the end: rounding each step would drift by 1. */
export function computeDay1Attributes(pillars: PillarScores): AttributeScores {
  const scores = {} as Record<Attribute, number>;
  for (const attribute of ATTRIBUTES) {
    const sources = ATTRIBUTE_SOURCE_PILLARS[attribute];
    const average = sources.reduce((sum, pillar) => sum + pillars[pillar], 0) / sources.length;
    scores[attribute] = Math.round(ATTRIBUTE_BASE + (average - PILLAR_START) / ATTRIBUTE_PILLAR_DIVISOR);
  }
  return scores;
}
