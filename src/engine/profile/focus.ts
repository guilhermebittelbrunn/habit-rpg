import { MAX_AREAS, PILLAR_BY_AREA, PILLAR_TIEBREAK_ORDER } from "../constants";
import { PILLARS, type Pillar, type PillarScores, type WeightedArea } from "../types";

/**
 * The weakest pillar is the focus. On a tie, the pillar of the area picked first in A2 wins; pillars
 * with no area in A2 come after every A2 pillar, in PILLAR_TIEBREAK_ORDER.
 */
export function pickFocus(pillars: PillarScores, areas: readonly WeightedArea[]): Pillar {
  const tiebreakRank = (pillar: Pillar): number => {
    const areaIndex = areas.findIndex(({ area }) => PILLAR_BY_AREA[area] === pillar);
    return areaIndex === -1 ? MAX_AREAS + PILLAR_TIEBREAK_ORDER.indexOf(pillar) : areaIndex;
  };
  const isWeaker = (candidate: Pillar, current: Pillar): boolean =>
    (pillars[candidate] - pillars[current] || tiebreakRank(candidate) - tiebreakRank(current)) < 0;

  return PILLARS.reduce((weakest, pillar) => (isWeaker(pillar, weakest) ? pillar : weakest));
}
