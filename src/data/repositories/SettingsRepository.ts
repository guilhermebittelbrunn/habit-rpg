import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";

export const SETTINGS_KEYS = {
  language: "language",
  anchorTimes: "anchor_times",
  lastBackupAt: "last_backup_at",
  checkinPromptedOn: "checkin_prompted_on",
  dayCompleteShownOn: "day_complete_shown_on",
  levelUpShown: "level_up_shown",
  streakMilestoneShownOn: "streak_milestone_shown_on",
} as const;
export type SettingsKey = (typeof SETTINGS_KEYS)[keyof typeof SETTINGS_KEYS];

export class SettingsRepository {
  constructor(private readonly db: DbAdapter) {}

  async get(key: SettingsKey): Promise<string | null> {
    const row = await this.db.get<{ value: string }>("SELECT value FROM settings WHERE key = ?", [key]);
    return row?.value ?? null;
  }

  async set(key: SettingsKey, value: string, now: Date): Promise<void> {
    try {
      await this.db.run(
        `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [key, value, now.toISOString()],
      );
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
