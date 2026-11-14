import type { DbAdapter } from "@/data/adapter";
import { CompletionRepository } from "@/data/repositories/CompletionRepository";
import type { AttributeScores } from "@/engine/types";
import { cycleDay1Attributes } from "@/engine/xp";

/** Day 1 attributes of the program: the profile's, plus what the earlier cycles of the same profile added. */
export async function loadDay1Attributes(
  db: DbAdapter,
  programId: number,
  profileDay1: AttributeScores,
): Promise<AttributeScores> {
  const earlier = await new CompletionRepository(db).listEarlierInProfile(programId);
  return cycleDay1Attributes(profileDay1, earlier);
}
