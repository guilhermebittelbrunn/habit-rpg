import type { DbAdapter } from "@/data/adapter";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { type JourneyView, journeyView, programDayNumber, programPhase } from "@/engine/progression";
import type { LocalDate } from "@/engine/types";
import { type LevelTier, levelForXp, levelTier } from "@/engine/xp";
import type { ProgramDay } from "../milestones/useMilestoneText";

export interface JourneyData {
  day: ProgramDay;
  view: JourneyView;
  /** The character's look for the current level, used as the marker. */
  tier: LevelTier;
}

export function journeyData(startDate: LocalDate, today: LocalDate, totalXp: number): JourneyData {
  const dayNumber = programDayNumber(startDate, today);
  return {
    day: { dayNumber, phase: programPhase(dayNumber) },
    view: journeyView(dayNumber),
    tier: levelTier(levelForXp(totalXp)),
  };
}

/** The latest program's journey; null before the onboarding is confirmed. */
export async function loadJourney(db: DbAdapter, today: LocalDate): Promise<JourneyData | null> {
  const [program, totalXp] = await Promise.all([
    new ProgramRepository(db).getLatest(),
    new XpRepository(db).total(),
  ]);
  return program ? journeyData(program.startDate, today, totalXp) : null;
}
