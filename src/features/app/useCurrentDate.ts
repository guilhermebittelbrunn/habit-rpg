import { useEffect, useState } from "react";
import { AppState } from "react-native";
import type { LocalDate } from "@/engine/types";
import { toLocalDate } from "./localDate";

export const TODAY_CHECK_INTERVAL_MS = 30_000;

/** Today's calendar day; follows midnight while the app stays open and when it comes back to the foreground. */
export function useCurrentDate(): LocalDate {
  const [today, setToday] = useState(() => toLocalDate(new Date()));

  useEffect(() => {
    const check = () => setToday(toLocalDate(new Date()));
    const timer = setInterval(check, TODAY_CHECK_INTERVAL_MS);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return today;
}
