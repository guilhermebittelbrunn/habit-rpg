import { formatClock, parseClock } from "@/engine/calendar";
import { ANCHORS, type Anchor } from "@/engine/questionnaire";
import type { AnchorTimeOverrides, ClockMinutes } from "@/engine/types";

/** Anchor times stored as `{"wake_up":"07:15"}`; a broken value or entry falls back to the default time. */
export function parseAnchorTimeOverrides(value: string | null): AnchorTimeOverrides {
  if (value === null) return {};
  let stored: unknown;
  try {
    stored = JSON.parse(value);
  } catch {
    return {};
  }
  if (typeof stored !== "object" || stored === null || Array.isArray(stored)) return {};
  const entries = stored as Record<string, unknown>;
  const overrides: Partial<Record<Anchor, ClockMinutes>> = {};
  for (const anchor of ANCHORS) {
    const clock = entries[anchor];
    const minutes = typeof clock === "string" ? parseClock(clock) : null;
    if (minutes !== null) overrides[anchor] = minutes;
  }
  return overrides;
}

export function serializeAnchorTimeOverrides(overrides: AnchorTimeOverrides): string {
  const stored: Partial<Record<Anchor, string>> = {};
  for (const anchor of ANCHORS) {
    const minutes = overrides[anchor];
    if (minutes !== undefined) stored[anchor] = formatClock(minutes);
  }
  return JSON.stringify(stored);
}
