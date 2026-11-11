import { useState } from "react";
import { addDays } from "@/engine/calendar";
import type { LocalDate } from "@/engine/types";

export interface DateBounds {
  start: LocalDate;
  end: LocalDate;
}

export type RelativeDay = "today" | "yesterday" | "tomorrow";

export interface SelectedDate {
  date: LocalDate;
  /** null for any day other than yesterday, today and tomorrow. */
  relative: RelativeDay | null;
  canGoBack: boolean;
  canGoForward: boolean;
  previous(): void;
  next(): void;
  backToToday(): void;
}

export function relativeDay(date: LocalDate, today: LocalDate): RelativeDay | null {
  if (date === today) return "today";
  if (date === addDays(today, -1)) return "yesterday";
  if (date === addDays(today, 1)) return "tomorrow";
  return null;
}

/**
 * Day shown on the screen, from Day 1 to Day 66 (or today, when it falls outside them). While it shows today it
 * keeps following today, so the screen moves to the new day at midnight.
 */
export function useSelectedDate(today: LocalDate, bounds: DateBounds | null): SelectedDate {
  // null means "today", whatever day today is.
  const [picked, setPicked] = useState<LocalDate | null>(null);
  const date = picked ?? today;
  const first = bounds && bounds.start < today ? bounds.start : today;
  const last = bounds && bounds.end > today ? bounds.end : today;
  const canGoBack = bounds !== null && date > first;
  const canGoForward = bounds !== null && date < last;

  const goTo = (target: LocalDate) => setPicked(target === today ? null : target);

  return {
    date,
    relative: relativeDay(date, today),
    canGoBack,
    canGoForward,
    previous: () => {
      if (canGoBack) goTo(addDays(date, -1));
    },
    next: () => {
      if (canGoForward) goTo(addDays(date, 1));
    },
    backToToday: () => setPicked(null),
  };
}
