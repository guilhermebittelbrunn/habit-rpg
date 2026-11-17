import { BUILDING_LAST_DAY, FOUNDATION_LAST_DAY, PROGRAM_DAYS } from "../constants";
import {
  type ActivePhase,
  type LocalDate,
  PHASE_SCREENS,
  type PhaseScreen,
  type ProgramInfo,
} from "../types";
import { validateLocalDate, validateProgram } from "./validate";
import { programDayNumber, programPhase } from "./weeks";

export interface PhaseSpan {
  phase: ActivePhase;
  firstDay: number;
  lastDay: number;
  days: number;
}

export interface PhaseSegment extends PhaseSpan {
  status: "done" | "current" | "next";
  /** Days of the phase already reached, today included; `days` once it is done, 0 before it starts. */
  daysIn: number;
}

export interface PhaseChangeCelebration {
  phase: Exclude<PhaseScreen, "after">;
  /** Program day the screen opened on. */
  dayNumber: number;
  phaseNumber: number;
  phaseCount: number;
  timeline: readonly PhaseSegment[];
}

export interface PhaseScreenInput {
  program: ProgramInfo;
  today: LocalDate;
  /** Last phase screen shown for this program. */
  shown: PhaseScreen | null;
  /** A week review is waiting, even if deferred. */
  reviewPending: boolean;
}

const SPAN_BOUNDS: readonly (readonly [ActivePhase, number, number])[] = [
  ["foundation", 1, FOUNDATION_LAST_DAY],
  ["building", FOUNDATION_LAST_DAY + 1, BUILDING_LAST_DAY],
  ["consolidation", BUILDING_LAST_DAY + 1, PROGRAM_DAYS],
];

export function programPhases(): PhaseSpan[] {
  return SPAN_BOUNDS.map(([phase, firstDay, lastDay]) => ({
    phase,
    firstDay,
    lastDay,
    days: lastDay - firstDay + 1,
  }));
}

export function phaseTimeline(dayNumber: number): PhaseSegment[] {
  return programPhases().map((span) => {
    if (dayNumber > span.lastDay) return { ...span, status: "done", daysIn: span.days };
    if (dayNumber < span.firstDay) return { ...span, status: "next", daysIn: 0 };
    return { ...span, status: "current", daysIn: dayNumber - span.firstDay + 1 };
  });
}

export interface JourneyView {
  /** The three regions in order, with status and days reached. */
  regions: readonly PhaseSegment[];
  /** Region the Insight card shows: the current one; the last once the 66 days are over; null before Day 1. */
  focus: PhaseSegment | null;
  /** Every region is done: the 66 days are over. */
  finished: boolean;
}

/** The three regions of the 66 days and the one the Insight card shows. */
export function journeyView(dayNumber: number): JourneyView {
  const regions = phaseTimeline(dayNumber);
  if (dayNumber < 1) return { regions, focus: null, finished: false };
  const current = regions.find((region) => region.status === "current");
  if (current) return { regions, focus: current, finished: false };
  return { regions, focus: regions.at(-1) ?? null, finished: true };
}

/**
 * The phase screen to open now, or null. Each opens once per program; skipped phases collapse into the current
 * one, and the end of the cycle waits for the last week review so its numbers no longer change.
 */
export function phaseScreenDue(input: PhaseScreenInput): PhaseScreen | null {
  validateProgram(input.program);
  validateLocalDate(input.today);
  const phase = programPhase(programDayNumber(input.program.startDate, input.today));
  if (phase === "foundation") return null;
  if (phase === "after" && input.reviewPending) return null;
  if (input.shown !== null && PHASE_SCREENS.indexOf(input.shown) >= PHASE_SCREENS.indexOf(phase)) return null;
  return phase;
}

export function phaseChangeCelebration(
  program: ProgramInfo,
  today: LocalDate,
  phase: Exclude<PhaseScreen, "after">,
): PhaseChangeCelebration {
  validateProgram(program);
  validateLocalDate(today);
  const dayNumber = programDayNumber(program.startDate, today);
  const spans = programPhases();
  return {
    phase,
    dayNumber,
    phaseNumber: spans.findIndex((span) => span.phase === phase) + 1,
    phaseCount: spans.length,
    timeline: phaseTimeline(dayNumber),
  };
}
