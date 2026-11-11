import type { DbAdapter } from "@/data/adapter";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import type { CompletionRecord, WeekReviewResult } from "@/engine/types";
import { markCelebrations, reviewCelebrations } from "@/engine/xp";
import { useCelebrations } from "@/state/celebrations";
import { readMarks, writeMarks } from "./marks";

export interface ReviewCelebrationContext {
  db: DbAdapter;
  now: Date;
  /** The saved review, with the person's choices applied. */
  applied: WeekReviewResult;
  /** Completions of the program. */
  completions: readonly CompletionRecord[];
  totalXpBefore: number;
}

/** Queues the celebrations of a saved review. A failure here never undoes nor reports the review. */
export async function celebrateReview(context: ReviewCelebrationContext): Promise<void> {
  try {
    const [totalXpAfter, marks, stored] = await Promise.all([
      new XpRepository(context.db).total(),
      readMarks(context.db),
      new ProfileRepository(context.db).getLatest(),
    ]);
    if (!stored) return;
    const events = reviewCelebrations({
      applied: context.applied,
      completions: context.completions,
      totalXpBefore: context.totalXpBefore,
      totalXpAfter,
      marks,
      day1: stored.profile.day1Attributes,
    });
    if (events.length === 0) return;
    await writeMarks(context.db, marks, markCelebrations(marks, events), context.now);
    useCelebrations.getState().enqueue(events, 0);
  } catch {
    // The review is saved and Today already shows its result; only the celebration is lost.
  }
}
