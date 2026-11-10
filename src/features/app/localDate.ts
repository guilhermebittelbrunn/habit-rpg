import type { LocalDate } from "@/engine/types";

function twoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/** The device's calendar day for an instant, as the engine expects it. */
export function toLocalDate(now: Date): LocalDate {
  return `${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}`;
}
