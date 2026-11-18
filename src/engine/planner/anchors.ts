import { MAX_QUESTS_PER_ANCHOR, PREFERRED_TIME_ANCHOR, WAKE_QUEST } from "../constants";
import { ANCHORS, type Anchor } from "../questionnaire/options";
import type { Quest, QuestionnaireSignals } from "../types";

/** Closest anchor to the reference in the order of the day; on a tie, the earlier one. */
function nearest(candidates: readonly Anchor[], reference: Anchor): Anchor | undefined {
  const referenceIndex = ANCHORS.indexOf(reference);
  let best: Anchor | undefined;
  let bestDistance = Number.POSITIVE_INFINITY;
  ANCHORS.forEach((anchor, index) => {
    const distance = Math.abs(index - referenceIndex);
    if (candidates.includes(anchor) && distance < bestDistance) {
      best = anchor;
      bestDistance = distance;
    }
  });
  return best;
}

/**
 * Step 7. Returns a picker that must be called in plan order: quests that came in earlier pick first,
 * and each pick takes one of the anchor's slots.
 */
export function createAnchorPicker(signals: QuestionnaireSignals): (quest: Quest, chosen?: Anchor) => Anchor {
  const load = new Map<Anchor, number>();
  const marked = signals.anchors;

  return (quest, chosen) => {
    const reference = marked.includes(quest.anchorDefault)
      ? quest.anchorDefault
      : PREFERRED_TIME_ANCHOR[signals.preferredTime];
    // Waking up is the cue of the wake quest itself, so it stays on that anchor even when the anchor is full.
    const pinned =
      quest.id === WAKE_QUEST && marked.includes(quest.anchorDefault) ? quest.anchorDefault : undefined;
    const withRoom = marked.filter((anchor) => (load.get(anchor) ?? 0) < MAX_QUESTS_PER_ANCHOR);
    // With every marked anchor full, the quest still gets one: a quest without an anchor has no cue.
    const anchor =
      chosen ?? pinned ?? nearest(withRoom, reference) ?? nearest(marked, reference) ?? quest.anchorDefault;
    load.set(anchor, (load.get(anchor) ?? 0) + 1);
    return anchor;
  };
}
