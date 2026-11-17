import {
  GOAL_ROUNDING_TOLERANCE,
  MINUTES_PER_HOUR,
  SESSION_GOAL_DISTANCE_FACTOR,
  SESSION_LOG_DISTANCE_DECIMALS,
  SESSION_LOG_DISTANCE_KM_MAX,
  SESSION_LOG_DISTANCE_KM_MIN,
  SESSION_LOG_MINUTES_MAX,
  SESSION_LOG_MINUTES_MIN,
  SESSION_LOG_SPEED_DECIMALS,
  SESSION_LOG_SPEED_KMH_MAX,
  SESSION_LOG_SPEED_KMH_MIN,
} from "../constants";
import { sessionDistanceKm } from "../planner/goals";
import type {
  CompletionRecord,
  DayQuest,
  Energy,
  LocalDate,
  QuestId,
  SessionEntry,
  SessionGoal,
  SessionLogView,
  SessionRecord,
} from "../types";
import { requireEditableDay } from "./access";
import { isDoneOn, type ProgramState, questsForDay } from "./day";
import { invalidProgress } from "./validate";

export type SessionLogField = "minutes" | "speedKmh" | "distanceKm";

export interface SessionLogInput extends ProgramState {
  questId: QuestId;
  date: LocalDate;
  today: LocalDate;
  /** Energy checked in on `date`: a difficult day asks for the minimal session. */
  energy: Energy | null;
  completions: readonly CompletionRecord[];
  entry: SessionEntry;
}

/**
 * complete: the record reaches the goal of a quest to do. undo: it falls short on a done quest.
 * set: only the record changes.
 */
export type SessionLogChange = { kind: "complete" } | { kind: "undo" } | { kind: "set" };

function reaches(value: number, goal: number): boolean {
  return value + GOAL_ROUNDING_TOLERANCE >= goal;
}

/** Distance of a record in km: typed, or minutes × km/h ÷ 60. */
export function sessionEntryDistanceKm(entry: SessionEntry): number {
  return entry.kind === "distance" ? entry.distanceKm : (entry.minutes * entry.speedKmh) / MINUTES_PER_HOUR;
}

/**
 * Distance a record must reach: the smaller of the exact one and the one the screens show to 0.1 km, so the
 * number on screen always counts.
 */
export function sessionGoalDistanceKm(goal: SessionGoal): number {
  const exact = sessionDistanceKm(goal);
  const shown = Math.round(exact * SESSION_GOAL_DISTANCE_FACTOR) / SESSION_GOAL_DISTANCE_FACTOR;
  return Math.min(exact, shown);
}

/** A record counts when it reaches the goal's minutes or its distance; a distance-only record has no minutes. */
export function sessionMeetsGoal(goal: SessionGoal, entry: SessionEntry): boolean {
  if (entry.kind === "time_speed" && reaches(entry.minutes, goal.minutes)) return true;
  return reaches(sessionEntryDistanceKm(entry), sessionGoalDistanceKm(goal));
}

function hasDecimals(value: number, decimals: number): boolean {
  const scaled = value * 10 ** decimals;
  return Math.abs(scaled - Math.round(scaled)) <= GOAL_ROUNDING_TOLERANCE * 10 ** decimals;
}

function inRange(value: number, min: number, max: number): boolean {
  return value + GOAL_ROUNDING_TOLERANCE >= min && value - GOAL_ROUNDING_TOLERANCE <= max;
}

export function isSessionFieldValid(field: SessionLogField, value: number | null): boolean {
  if (value === null || !Number.isFinite(value)) return false;
  switch (field) {
    case "minutes":
      return Number.isInteger(value) && inRange(value, SESSION_LOG_MINUTES_MIN, SESSION_LOG_MINUTES_MAX);
    case "speedKmh":
      return (
        inRange(value, SESSION_LOG_SPEED_KMH_MIN, SESSION_LOG_SPEED_KMH_MAX) &&
        hasDecimals(value, SESSION_LOG_SPEED_DECIMALS)
      );
    case "distanceKm":
      return (
        inRange(value, SESSION_LOG_DISTANCE_KM_MIN, SESSION_LOG_DISTANCE_KM_MAX) &&
        hasDecimals(value, SESSION_LOG_DISTANCE_DECIMALS)
      );
  }
}

export function isSessionEntryValid(entry: SessionEntry): boolean {
  return entry.kind === "distance"
    ? isSessionFieldValid("distanceKm", entry.distanceKm)
    : isSessionFieldValid("minutes", entry.minutes) && isSessionFieldValid("speedKmh", entry.speedKmh);
}

/**
 * The record is worth no XP of its own: one that reaches the day's goal completes the quest, and one that falls
 * short of a done quest takes the completion back, as removing a step of water does.
 */
export function planSessionLog(input: SessionLogInput): SessionLogChange {
  requireEditableDay(input.program, input.today, input.date);
  if (!isSessionEntryValid(input.entry)) throw invalidProgress("session");
  const dayQuest = questsForDay(input).find((quest) => quest.questId === input.questId);
  if (!dayQuest || dayQuest.session === null) throw invalidProgress("quest");
  const met = sessionMeetsGoal(dayQuest.session, input.entry);
  const done = isDoneOn(input.completions, input.questId, input.date);
  if (met) return done ? { kind: "set" } : { kind: "complete" };
  return done ? { kind: "undo" } : { kind: "set" };
}

/** The quest screen's view of the day's record; null without a record or for quests without a session goal. */
export function sessionLogView(
  dayQuest: DayQuest | null,
  date: LocalDate,
  sessions: readonly SessionRecord[],
): SessionLogView | null {
  if (!dayQuest || dayQuest.session === null) return null;
  const record = sessions.find(
    (candidate) => candidate.questId === dayQuest.questId && candidate.date === date,
  );
  if (!record) return null;
  return {
    entry: record.entry,
    distanceKm: sessionEntryDistanceKm(record.entry),
    met: sessionMeetsGoal(dayQuest.session, record.entry),
  };
}
