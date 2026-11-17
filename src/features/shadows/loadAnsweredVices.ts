import type { DbAdapter } from "@/data/adapter";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { answeredVices, type Vice } from "@/engine/questionnaire";

/** Vices marked in the latest answers; none when the answers are missing or cannot be read. */
export async function loadAnsweredVices(db: DbAdapter): Promise<readonly Vice[]> {
  try {
    const stored = await new AnswersRepository(db).getLatest();
    return stored ? answeredVices(stored.answers) : [];
  } catch {
    return [];
  }
}
