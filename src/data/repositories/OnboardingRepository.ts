import type { Answers, HealthBaselineInput, HealthDataSource, Plan, Profile } from "@/engine/types";
import type { DbAdapter } from "../adapter";
import { DataError, isDataError } from "../errors";
import { AnswersRepository } from "./AnswersRepository";
import { ProfileRepository } from "./ProfileRepository";
import { insertProgram } from "./ProgramRepository";

export interface CompleteOnboardingInput {
  /** Already pruned of hidden questions. */
  answers: Answers;
  profile: Profile;
  baseline: HealthBaselineInput | null;
  healthSource: HealthDataSource | null;
  plan: Plan;
}

export class OnboardingRepository {
  constructor(private readonly db: DbAdapter) {}

  /** Final answers, profile, program with week 1 and the draft removal, all or nothing. */
  async complete(input: CompleteOnboardingInput, now: Date): Promise<{ programId: number }> {
    try {
      return await this.db.transaction(async (tx) => {
        const answers = new AnswersRepository(tx);
        const answersId = await answers.save(input.answers, now);
        const profileId = await new ProfileRepository(tx).save(
          { answersId, profile: input.profile, baseline: input.baseline, healthSource: input.healthSource },
          now,
        );
        const programId = await insertProgram(tx, { profileId, plan: input.plan }, now.toISOString());
        await answers.deleteDraft();
        return { programId };
      });
    } catch (cause) {
      throw isDataError(cause) ? cause : new DataError("DB_WRITE_FAILED", { cause });
    }
  }
}
