import { useTranslation } from "react-i18next";
import { programPhases } from "@/engine/progression";

/** "Phase 1 · Foundation · Days 1 to 21" for a day inside the program; null outside it or while the day loads. */
export function usePhaseLabel(dayNumber: number | null): string | null {
  const { t } = useTranslation();
  if (dayNumber === null) return null;
  const phases = programPhases();
  const index = phases.findIndex((span) => dayNumber >= span.firstDay && dayNumber <= span.lastDay);
  const span = phases[index];
  if (!span) return null;
  return t("today.header.phase", {
    number: index + 1,
    phase: t(`milestones.phaseName.${span.phase}`),
    first: span.firstDay,
    last: span.lastDay,
  });
}
