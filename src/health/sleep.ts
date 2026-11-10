import type { SleepSession } from "./types";

const MS_PER_HOUR = 3_600_000;

/** Night of a session: the date it ends, so a night that starts before midnight belongs to the wake day. */
function nightOf(session: SleepSession): string {
  return session.end.slice(0, 10);
}

/** Mean hours per night; sessions ending on the same date add up. null without sessions. */
export function meanSleepHours(sessions: readonly SleepSession[]): number | null {
  if (sessions.length === 0) return null;
  const totalMs = sessions.reduce(
    (sum, session) => sum + (Date.parse(session.end) - Date.parse(session.start)),
    0,
  );
  const nights = new Set(sessions.map(nightOf)).size;
  return totalMs / MS_PER_HOUR / nights;
}
