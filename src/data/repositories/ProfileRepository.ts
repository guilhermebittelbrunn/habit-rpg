import type { HealthBaselineInput, HealthDataSource, Profile } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError } from "../errors";
import {
  PROFILE_COLUMNS,
  type ProfileRow,
  profileToParams,
  rowToStoredProfile,
  type StoredProfile,
} from "../mappers/profileMapper";

export type { StoredProfile } from "../mappers/profileMapper";

export interface SaveProfileInput {
  answersId: number;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  /** Source of `baseline`; saved with it so a later read knows whether it was measured. */
  healthSource: HealthDataSource | null;
}

const INSERT_PROFILE = `INSERT INTO profiles (${PROFILE_COLUMNS.join(", ")})
  VALUES (${PROFILE_COLUMNS.map(() => "?").join(", ")})`;

export class ProfileRepository {
  constructor(private readonly db: DbAdapter) {}

  async save(input: SaveProfileInput, now: Date): Promise<number> {
    try {
      const result = await this.db.run(
        INSERT_PROFILE,
        profileToParams(
          input.answersId,
          input.profile,
          input.baseline,
          input.healthSource,
          now.toISOString(),
        ),
      );
      return result.lastInsertRowId;
    } catch (cause) {
      throw new DataError("DB_WRITE_FAILED", { cause });
    }
  }

  async getLatest(): Promise<StoredProfile | null> {
    const row = await this.db.get<ProfileRow>(
      `SELECT id, ${PROFILE_COLUMNS.join(", ")} FROM profiles ORDER BY id DESC LIMIT 1`,
    );
    return row ? rowToStoredProfile(row) : null;
  }
}
