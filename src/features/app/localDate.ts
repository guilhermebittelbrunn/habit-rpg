import { MINUTES_PER_HOUR } from "@/engine/constants";
import type { ClockMinutes, LocalDate } from "@/engine/types";

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/** The device's calendar day for an instant, as the engine expects it. */
export function toLocalDate(now: Date): LocalDate {
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
}

/** Minutes since the device's midnight for an instant. */
export function minutesOfDay(now: Date): ClockMinutes {
  return now.getHours() * MINUTES_PER_HOUR + now.getMinutes();
}

/** The device instant of a local day and minute; DST gaps follow the platform's Date. */
export function toDeviceDate(date: LocalDate, minutes: ClockMinutes): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day, Math.floor(minutes / MINUTES_PER_HOUR), minutes % MINUTES_PER_HOUR);
}
