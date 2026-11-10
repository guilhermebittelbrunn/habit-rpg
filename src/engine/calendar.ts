import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from "./constants";
import type { ClockMinutes, LocalDate } from "./types";

const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const CLOCK_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const ISO_DATE_LENGTH = "YYYY-MM-DD".length;
const MS_PER_DAY = 86_400_000;

// Calendar math runs on UTC midnight of the given day, so the device time zone and DST never shift it.
function toUtc(date: LocalDate): Date | null {
  const match = LOCAL_DATE_PATTERN.exec(date);
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  if (year === undefined || month === undefined || day === undefined) return null;
  const utc = new Date(Date.UTC(year, month - 1, day));
  const roundTrips =
    utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
  return roundTrips ? utc : null;
}

function requireUtc(date: LocalDate): Date {
  const utc = toUtc(date);
  if (!utc) throw new RangeError(`Not a local date: ${date}`);
  return utc;
}

export function isLocalDate(value: string): boolean {
  return toUtc(value) !== null;
}

export function addDays(date: LocalDate, amount: number): LocalDate {
  const utc = requireUtc(date);
  utc.setUTCDate(utc.getUTCDate() + amount);
  return utc.toISOString().slice(0, ISO_DATE_LENGTH);
}

/** Calendar days from `from` to `to`; negative when `to` comes first. */
export function daysBetween(from: LocalDate, to: LocalDate): number {
  return Math.round((requireUtc(to).getTime() - requireUtc(from).getTime()) / MS_PER_DAY);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOf(date: LocalDate): number {
  return requireUtc(date).getUTCDay();
}

/** Minutes since midnight for an `HH:mm` string; null when the string is not a valid clock time. */
export function parseClock(value: string): ClockMinutes | null {
  const match = CLOCK_PATTERN.exec(value);
  if (!match) return null;
  return Number(match[1]) * MINUTES_PER_HOUR + Number(match[2]);
}

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/** `HH:mm` for minutes since midnight; the inverse of `parseClock`. */
export function formatClock(minutes: ClockMinutes): string {
  if (!Number.isInteger(minutes) || minutes < 0 || minutes >= MINUTES_PER_DAY) {
    throw new RangeError(`Not a clock time: ${minutes}`);
  }
  return `${twoDigits(Math.floor(minutes / MINUTES_PER_HOUR))}:${twoDigits(minutes % MINUTES_PER_HOUR)}`;
}
