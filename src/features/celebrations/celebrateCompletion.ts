import type { DbAdapter } from "@/data/adapter";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import type { CompletionRecord, LocalDate, QuestId } from "@/engine/types";
import { completionCelebrations, markCelebrations } from "@/engine/xp";
import { useCelebrations } from "@/state/celebrations";
import { loadDay1Attributes } from "../app/loadDay1Attributes";
import type { LoadedProgram } from "../today/loadProgramState";
import { readMarks, writeMarks } from "./marks";

export interface CompletionCelebrationContext extends LoadedProgram {
  db: DbAdapter;
  now: Date;
  /** Day of the completion. */
  date: LocalDate;
  today: LocalDate;
  questId: QuestId;
  minimal: boolean;
  totalXpBefore: number;
  /** Wait before showing, so the "+XP" of the completion rises first. */
  delayMs: number;
}

/** Queues the celebrations of a saved completion. A failure here never undoes nor reports the completion. */
export async function celebrateCompletion(context: CompletionCelebrationContext): Promise<void> {
  try {
    const xp = new XpRepository(context.db);
    const [totalXpAfter, xpEntries, marks, stored] = await Promise.all([
      xp.total(),
      xp.listByProgram(context.program.id),
      readMarks(context.db),
      new ProfileRepository(context.db).getLatest(),
    ]);
    if (!stored) return;
    const day1 = await loadDay1Attributes(context.db, context.program.id, stored.profile.day1Attributes);
    const completion: CompletionRecord = {
      questId: context.questId,
      date: context.date,
      minimal: context.minimal,
    };
    const events = completionCelebrations({
      program: context.program,
      weeks: context.weeks,
      quests: context.quests,
      date: context.date,
      today: context.today,
      completionsBefore: context.completions,
      completions: [...context.completions, completion],
      xpEntries,
      totalXpBefore: context.totalXpBefore,
      totalXpAfter,
      marks,
      day1,
    });
    if (events.length === 0) return;
    await writeMarks(context.db, marks, markCelebrations(marks, events), context.now);
    useCelebrations.getState().enqueue(events, context.delayMs);
  } catch {
    // The completion is saved and Today already shows it; only the celebration is lost.
  }
}
