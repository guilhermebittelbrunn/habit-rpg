import { ANCHOR_DEFAULT_TIMES, ANCHOR_TIME_STEP_MINUTES, MINUTES_PER_DAY } from "../constants";
import { EngineError, type InvalidReminderInputField } from "../errors";
import { ANCHORS, type Anchor } from "../questionnaire/options";
import type { AnchorTimeOverrides, AnchorTimes, ClockMinutes } from "../types";

export function invalidReminder(field: InvalidReminderInputField): EngineError {
  return new EngineError("INVALID_REMINDER_INPUT", { field });
}

export function isClockMinutes(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < MINUTES_PER_DAY;
}

export function validateAnchorTimes(times: AnchorTimes): void {
  for (const anchor of ANCHORS) {
    if (!isClockMinutes(times[anchor])) throw invalidReminder("anchorTime");
  }
}

/** Every anchor's time: the person's change when there is one, else the default. */
export function resolveAnchorTimes(overrides: AnchorTimeOverrides): AnchorTimes {
  const times = { ...ANCHOR_DEFAULT_TIMES };
  for (const anchor of ANCHORS) {
    const override = overrides[anchor];
    if (override !== undefined) times[anchor] = override;
  }
  validateAnchorTimes(times);
  return times;
}

/** Moves a time one step earlier (-1) or later (1), wrapping around midnight. */
export function shiftAnchorTime(minutes: ClockMinutes, direction: -1 | 1): ClockMinutes {
  if (!isClockMinutes(minutes)) throw invalidReminder("anchorTime");
  const shifted = minutes + direction * ANCHOR_TIME_STEP_MINUTES;
  return ((shifted % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
}

/** The overrides with one anchor changed; a time equal to the default is not an override. */
export function withAnchorTime(
  overrides: AnchorTimeOverrides,
  anchor: Anchor,
  minutes: ClockMinutes,
): AnchorTimeOverrides {
  if (!isClockMinutes(minutes)) throw invalidReminder("anchorTime");
  const { [anchor]: _previous, ...others } = overrides;
  return minutes === ANCHOR_DEFAULT_TIMES[anchor] ? others : { ...others, [anchor]: minutes };
}
