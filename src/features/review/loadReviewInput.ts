import { openDatabase } from "@/data/openDatabase";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { ReviewRepository } from "@/data/repositories/ReviewRepository";
import { pendingReview } from "@/engine/progression";
import { deriveSignals } from "@/engine/questionnaire";
import type { LocalDate, PendingReview } from "@/engine/types";
import { shadowChanges } from "@/engine/xp";
import { getHealthProvider, type HealthProvider, meanSleepHours } from "@/health";
import type { LoadedReview } from "@/state/review";
import { loadProgramState } from "../today/loadProgramState";

/** A health read that fails or finds no sleep leaves the sleep limit out of the review. */
async function weekSleepHours(
  provider: HealthProvider,
  from: LocalDate,
  to: LocalDate,
): Promise<number | null> {
  try {
    return meanSleepHours(await provider.getSleep({ from, to }));
  } catch {
    return null;
  }
}

/**
 * Everything the review of the pending week needs; null when no week waits for a review. `onPending` hears
 * the week before the rest is read, so a failure further on still knows which week it was.
 */
export async function loadReviewInput(
  today: LocalDate,
  onPending?: (pending: PendingReview) => void,
): Promise<LoadedReview | null> {
  const db = await openDatabase();
  const loaded = await loadProgramState(db);
  if (!loaded) return null;
  const reviews = new ReviewRepository(db);
  const lastReviewedWeek = await reviews.getLastReviewedWeek(loaded.program.id);
  const pending = pendingReview({ ...loaded, today, lastReviewedWeek });
  if (!pending) return null;
  onPending?.(pending);

  const [answers, profile, previousRows] = await Promise.all([
    new AnswersRepository(db).getLatest(),
    new ProfileRepository(db).getLatest(),
    reviews.getWeek(loaded.program.id, pending.weekNumber - 1),
  ]);
  if (!answers || !profile) throw new Error("No answers or profile for the program");
  const provider = getHealthProvider();
  const sleepHours = await weekSleepHours(provider, pending.week.startDate, pending.lastDay);
  const signals = deriveSignals(answers.answers);

  return {
    programId: loaded.program.id,
    pending,
    shadowChanges: shadowChanges({
      ...loaded,
      vices: signals.vices,
      week: pending.week,
      lastDay: pending.lastDay,
    }),
    input: {
      planner: {
        signals,
        profile: profile.profile,
        baseline: profile.baseline,
        healthSource: profile.healthSource,
        // Sleep quests are never suggested nor offered as swaps, so the wake-time median is not needed.
        medianWakeTime: null,
        startDate: loaded.program.startDate,
      },
      program: loaded.program,
      week: pending.week,
      quests: loaded.quests,
      completions: loaded.completions,
      previous: Object.fromEntries(previousRows.map((row) => [row.questId, row])),
      sleepHours,
      sleepSource: provider.source,
    },
  };
}
