export type EntryRoute = "/today" | "/questions" | "/welcome";

export interface EntryState {
  hasProgram: boolean;
  hasDraft: boolean;
}

/** Without a program, a draft only exists after the first answer, so whoever has one already saw the welcome. */
export function entryRoute({ hasProgram, hasDraft }: EntryState): EntryRoute {
  if (hasProgram) return "/today";
  return hasDraft ? "/questions" : "/welcome";
}
