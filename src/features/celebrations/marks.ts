import type { DbAdapter } from "@/data/adapter";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { isLocalDate } from "@/engine/calendar";
import type { LocalDate } from "@/engine/types";
import type { CelebrationMarks } from "@/engine/xp";

const POSITIVE_INTEGER = /^[1-9]\d*$/;

/** A stored value that is not a day counts as absent. */
export function parseShownDay(value: string | null): LocalDate | null {
  return value !== null && isLocalDate(value) ? value : null;
}

/** A stored value that is not a positive whole number counts as absent. */
export function parseShownLevel(value: string | null): number | null {
  return value !== null && POSITIVE_INTEGER.test(value) ? Number(value) : null;
}

export async function readMarks(db: DbAdapter): Promise<CelebrationMarks> {
  const settings = new SettingsRepository(db);
  const [day, level, milestone] = await Promise.all([
    settings.get(SETTINGS_KEYS.dayCompleteShownOn),
    settings.get(SETTINGS_KEYS.levelUpShown),
    settings.get(SETTINGS_KEYS.streakMilestoneShownOn),
  ]);
  return {
    dayCompleteOn: parseShownDay(day),
    level: parseShownLevel(level),
    streakMilestoneOn: parseShownDay(milestone),
  };
}

/** Writes only the marks that changed. */
export async function writeMarks(
  db: DbAdapter,
  before: CelebrationMarks,
  after: CelebrationMarks,
  now: Date,
): Promise<void> {
  const settings = new SettingsRepository(db);
  if (after.dayCompleteOn !== null && after.dayCompleteOn !== before.dayCompleteOn) {
    await settings.set(SETTINGS_KEYS.dayCompleteShownOn, after.dayCompleteOn, now);
  }
  if (after.level !== null && after.level !== before.level) {
    await settings.set(SETTINGS_KEYS.levelUpShown, String(after.level), now);
  }
  if (after.streakMilestoneOn !== null && after.streakMilestoneOn !== before.streakMilestoneOn) {
    await settings.set(SETTINGS_KEYS.streakMilestoneShownOn, after.streakMilestoneOn, now);
  }
}
