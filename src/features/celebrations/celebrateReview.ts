import type { DbAdapter } from "@/data/adapter";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import type { CompletionRecord, WeekReviewResult } from "@/engine/types";
import { markCelebrations, reviewCelebrations } from "@/engine/xp";
import { useCelebrations } from "@/state/celebrations";
import { loadDay1Attributes } from "../app/loadDay1Attributes";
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
    const [totalXpAfter, marks, stored, program] = await Promise.all([
      new XpRepository(context.db).total(),
      readMarks(context.db),
      new ProfileRepository(context.db).getLatest(),
      new ProgramRepository(context.db).getLatest(),
    ]);
    if (!stored) return;
    const day1 = program
      ? await loadDay1Attributes(context.db, program.id, stored.profile.day1Attributes)
      : stored.profile.day1Attributes;
    const events = reviewCelebrations({
      applied: context.applied,
      completions: context.completions,
      totalXpBefore: context.totalXpBefore,
      totalXpAfter,
      marks,
      day1,
    });
    if (events.length === 0) return;
    await writeMarks(context.db, marks, markCelebrations(marks, events), context.now);
    useCelebrations.getState().enqueue(events, 0);
  } catch {
    // The review is saved and Today already shows its result; only the celebration is lost.
  }
}
