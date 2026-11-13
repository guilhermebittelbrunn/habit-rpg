import type { DbAdapter } from "@/data/adapter";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { phaseChangeCelebration, phaseScreenDue } from "@/engine/progression";
import type { LocalDate } from "@/engine/types";
import type { CelebrationEvent } from "@/engine/xp";

export type MilestoneScreen = { kind: "phase"; event: CelebrationEvent } | { kind: "cycle_end" };

export interface MilestoneScreenContext {
  programId: number;
  today: LocalDate;
  /** A week review is waiting, even if deferred. */
  reviewPending: boolean;
}

/**
 * The phase screen due now, marked as shown before it is returned: if the app ends with it still queued, it is
 * lost rather than shown twice. Any failure shows nothing.
 */
export async function dueMilestoneScreen(
  db: DbAdapter,
  context: MilestoneScreenContext,
): Promise<MilestoneScreen | null> {
  try {
    const programs = new ProgramRepository(db);
    const program = await programs.getLatest();
    if (!program || program.id !== context.programId) return null;
    const due = phaseScreenDue({
      program,
      today: context.today,
      shown: program.phaseShown,
      reviewPending: context.reviewPending,
    });
    if (due === null) return null;
    await programs.markPhaseShown(program.id, due);
    if (due === "after") return { kind: "cycle_end" };
    return {
      kind: "phase",
      event: { kind: "phase_change", ...phaseChangeCelebration(program, context.today, due) },
    };
  } catch {
    return null;
  }
}
