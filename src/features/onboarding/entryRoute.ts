export type EntryRoute = "/today" | "/contract" | "/questions" | "/welcome";

export interface EntryState {
  hasProgram: boolean;
  hasDraft: boolean;
  /** The latest program has no streak contract and Day 66 is not over. */
  needsContract: boolean;
}

/** Without a program, a draft only exists after the first answer, so whoever has one already saw the welcome. */
export function entryRoute({ hasProgram, hasDraft, needsContract }: EntryState): EntryRoute {
  if (hasProgram) return needsContract ? "/contract" : "/today";
  return hasDraft ? "/questions" : "/welcome";
}
