import { useState } from "react";
import {
  isSessionFieldValid,
  type SessionLogField,
  sessionEntryDistanceKm,
  sessionMeetsGoal,
} from "@/engine/progression";
import type { SessionEntry, SessionEntryKind, SessionGoal } from "@/engine/types";

type DraftFields = Record<SessionLogField, number | null>;

export interface SessionLogDraft {
  mode: SessionEntryKind;
  fields: Readonly<DraftFields>;
  invalid: Readonly<Record<SessionLogField, boolean>>;
  /** The record the fields describe; null while a field of the mode is empty or out of range. */
  entry: SessionEntry | null;
  /** Distance of time and speed; null in distance mode or while `entry` is null. */
  derivedDistanceKm: number | null;
  /** The record reaches the day's goal; null while `entry` is null. */
  met: boolean | null;
  setMode(mode: SessionEntryKind): void;
  setField(field: SessionLogField, value: number | null): void;
}

/** Without a record, the fields start at the day's session, so saving untouched is the same as completing. */
function initialFields(goal: SessionGoal, logged: SessionEntry | null): DraftFields {
  if (logged?.kind === "time_speed") {
    return { minutes: logged.minutes, speedKmh: logged.speedKmh, distanceKm: null };
  }
  return {
    minutes: goal.minutes,
    speedKmh: goal.speedKmh,
    distanceKm: logged?.kind === "distance" ? logged.distanceKm : null,
  };
}

function entryOf(mode: SessionEntryKind, fields: DraftFields): SessionEntry | null {
  const { minutes, speedKmh, distanceKm } = fields;
  if (mode === "distance") {
    return distanceKm !== null && isSessionFieldValid("distanceKm", distanceKm)
      ? { kind: "distance", distanceKm }
      : null;
  }
  return minutes !== null &&
    speedKmh !== null &&
    isSessionFieldValid("minutes", minutes) &&
    isSessionFieldValid("speedKmh", speedKmh)
    ? { kind: "time_speed", minutes, speedKmh }
    : null;
}

/**
 * The session sheet's fields. Switching mode keeps what was typed in the other one; whether a value is valid and
 * whether the record counts come from the engine.
 */
export function useSessionLogDraft(goal: SessionGoal, logged: SessionEntry | null): SessionLogDraft {
  const [mode, setMode] = useState<SessionEntryKind>(logged?.kind ?? "time_speed");
  const [fields, setFields] = useState<DraftFields>(() => initialFields(goal, logged));

  const entry = entryOf(mode, fields);

  return {
    mode,
    fields,
    invalid: {
      minutes: !isSessionFieldValid("minutes", fields.minutes),
      speedKmh: !isSessionFieldValid("speedKmh", fields.speedKmh),
      distanceKm: !isSessionFieldValid("distanceKm", fields.distanceKm),
    },
    entry,
    derivedDistanceKm: entry?.kind === "time_speed" ? sessionEntryDistanceKm(entry) : null,
    met: entry ? sessionMeetsGoal(goal, entry) : null,
    setMode,
    setField: (field, value) => setFields((current) => ({ ...current, [field]: value })),
  };
}
