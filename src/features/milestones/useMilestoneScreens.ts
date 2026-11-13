import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { openDatabase } from "@/data/openDatabase";
import type { LocalDate } from "@/engine/types";
import { useCelebrations } from "@/state/celebrations";
import { dueMilestoneScreen, type MilestoneScreen } from "./showMilestoneScreen";

export interface MilestoneScreensInput {
  /** null until Today has loaded the program. */
  programId: number | null;
  today: LocalDate;
  reviewPending: boolean;
  /** Today is about to hand over to the weekly review. */
  mustReview: boolean;
}

async function findScreen(programId: number, today: LocalDate, reviewPending: boolean) {
  try {
    return await dueMilestoneScreen(await openDatabase(), { programId, today, reviewPending });
  } catch {
    // Today shows its own read error; a phase screen is never worth a second one.
    return null;
  }
}

function show(screen: MilestoneScreen | null): void {
  if (screen?.kind === "phase") useCelebrations.getState().enqueue([screen.event], 0);
  if (screen?.kind === "cycle_end") router.push("/cycle-end");
}

/**
 * Opens the phase screen or the end of the cycle from Today, once each. Runs again when the day changes and when
 * a review is confirmed, so the phase comes after the review's own celebrations.
 */
export function useMilestoneScreens({
  programId,
  today,
  reviewPending,
  mustReview,
}: MilestoneScreensInput): void {
  const pending = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (programId === null || mustReview) return;
    // Each read waits for the previous one to record its mark, so two runs never show the same screen and a
    // change that arrives mid-read (a review confirmed, the day turning) is still checked.
    const check = () => findScreen(programId, today, reviewPending).then(show);
    pending.current = pending.current.then(check, check);
  }, [programId, today, reviewPending, mustReview]);
}
