import type { PendingReview } from "@/engine/types";
import { useReviewSession } from "@/state/review";

export interface ReviewGate {
  /** Today hands over to the review before showing anything. */
  mustReview: boolean;
  /** The review waits, deferred in this session: Today shows a reminder. */
  showReminder: boolean;
}

export function useReviewGate(review: PendingReview | null): ReviewGate {
  const deferral = useReviewSession((session) => session.deferral);
  if (!review) return { mustReview: false, showReminder: false };
  const deferred = deferral?.weekNumber === review.weekNumber && (deferral.anyDay || review.canDefer);
  return { mustReview: !deferred, showReminder: deferred };
}
