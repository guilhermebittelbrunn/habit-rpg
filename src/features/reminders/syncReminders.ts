import { parseAnchorTimeOverrides } from "@/data/mappers/anchorTimesMapper";
import { openDatabase } from "@/data/openDatabase";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { SkipRepository } from "@/data/repositories/SkipRepository";
import { reminderSchedule, resolveAnchorTimes } from "@/engine/reminders";
import i18n from "@/i18n";
import type { ErrorCode } from "@/i18n/errors";
import { minutesOfDay, toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";
import { loadProgramState } from "../today/loadProgramState";
import { buildReminderRequests } from "./reminderRequests";
import { getNotificationScheduler, type ReminderPermission } from "./scheduler";

export type ReminderSyncResult =
  | { status: "scheduled"; count: number }
  | { status: "no_program" }
  | { status: "not_allowed"; permission: Exclude<ReminderPermission, "granted"> }
  | { status: "error"; errorCode: ErrorCode };

type SyncListener = (result: ReminderSyncResult) => void;

const listeners = new Set<SyncListener>();
let current: Promise<ReminderSyncResult> | null = null;
let next: Promise<ReminderSyncResult> | null = null;

async function syncOnce(): Promise<ReminderSyncResult> {
  try {
    const scheduler = getNotificationScheduler();
    const permission = await scheduler.getPermission();
    if (permission !== "granted") return { status: "not_allowed", permission };
    const db = await openDatabase();
    const loaded = await loadProgramState(db);
    if (!loaded) {
      await scheduler.replaceAll([]);
      return { status: "no_program" };
    }
    const now = new Date();
    const today = toLocalDate(now);
    const [skips, storedTimes] = await Promise.all([
      new SkipRepository(db).listOn(loaded.program.id, today),
      new SettingsRepository(db).get(SETTINGS_KEYS.anchorTimes),
    ]);
    const items = reminderSchedule({
      program: loaded.program,
      weeks: loaded.weeks,
      quests: loaded.quests,
      completions: loaded.completions,
      skips,
      today,
      nowMinutes: minutesOfDay(now),
      anchorTimes: resolveAnchorTimes(parseAnchorTimeOverrides(storedTimes)),
    });
    const count = await scheduler.replaceAll(buildReminderRequests(items, i18n.t));
    return { status: "scheduled", count };
  } catch (error) {
    return { status: "error", errorCode: toErrorCode(error) };
  }
}

function start(): Promise<ReminderSyncResult> {
  const run = syncOnce().then((result) => {
    if (current === run && next === null) current = null;
    for (const listener of listeners) listener(result);
    return result;
  });
  current = run;
  return run;
}

/**
 * Recomputes every reminder and replaces the scheduled ones. Runs after the sync in progress, if any; calls made
 * meanwhile share that next run, since it already reads the latest data. Never rejects.
 */
export function requestReminderSync(): Promise<ReminderSyncResult> {
  if (!current) return start();
  next ??= current.then(() => {
    next = null;
    return start();
  });
  return next;
}

/** Calls the listener with the result of every sync, whoever asked for it. */
export function subscribeReminderSync(listener: SyncListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
