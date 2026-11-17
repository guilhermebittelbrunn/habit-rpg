import { useTranslation } from "react-i18next";
import { PROGRAM_DAYS } from "@/engine/constants";
import type { PhaseSegment } from "@/engine/progression";
import type { ActivePhase } from "@/engine/types";
import type { JourneyData } from "./loadJourney";

export interface JourneyText {
  title: string;
  label: string;
  open: string;
  empty: string;
  regionName(phase: ActivePhase): string;
  /** "Day 30 · 9 of 23 building days". */
  progress(dayNumber: number, region: PhaseSegment): string;
  /** The 66 days are over. */
  finished: string;
  /** Seal of a region already behind. */
  done: string;
  /** "Days 1 to 21". */
  days(region: PhaseSegment): string;
  status(region: PhaseSegment): string;
  cardA11y(journey: JourneyData): string;
  cardHint: string;
  regionA11y(region: PhaseSegment): string;
}

export function useJourneyText(): JourneyText {
  const { t } = useTranslation();
  const regionName = (phase: ActivePhase) => t(`milestones.phaseName.${phase}`);
  const span = (region: PhaseSegment) => ({
    phase: regionName(region.phase),
    first: region.firstDay,
    last: region.lastDay,
  });

  return {
    title: t("journeyMap.title"),
    label: t("journeyMap.label"),
    open: t("journeyMap.open"),
    empty: t("journeyMap.empty"),
    regionName,
    progress: (dayNumber, region) =>
      t(`journeyMap.progress.${region.phase}`, {
        day: dayNumber,
        dayIn: region.daysIn,
        days: region.days,
      }),
    finished: t("journeyMap.finished", { days: PROGRAM_DAYS }),
    done: t("journeyMap.status.done"),
    days: (region) => t("journeyMap.days", { first: region.firstDay, last: region.lastDay }),
    status: (region) =>
      region.status === "next"
        ? t("journeyMap.status.next", { day: region.firstDay })
        : t(`journeyMap.status.${region.status}`),
    cardA11y: ({ day, view }) => {
      if (view.finished) return t("journeyMap.cardFinishedA11y");
      if (!view.focus) return "";
      return t("journeyMap.cardA11y", {
        phase: regionName(view.focus.phase),
        dayIn: view.focus.daysIn,
        days: view.focus.days,
        day: day.dayNumber,
        total: PROGRAM_DAYS,
      });
    },
    cardHint: t("journeyMap.cardHint"),
    regionA11y: (region) =>
      region.status === "current"
        ? t("journeyMap.regionA11y.current", { ...span(region), dayIn: region.daysIn, days: region.days })
        : t(`journeyMap.regionA11y.${region.status}`, span(region)),
  };
}
