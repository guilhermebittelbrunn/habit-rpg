import { useTranslation } from "react-i18next";
import { FOUNDATION_LAST_DAY, LAST_STORY_CHAPTER, MAX_NEW_QUESTS, PROGRAM_DAYS } from "@/engine/constants";
import type { ContinuingQuest } from "@/engine/insight";
import type { PhaseChangeCelebration, PhaseSegment } from "@/engine/progression";
import type { ActivePhase, ProgramPhase } from "@/engine/types";
import { useGoalText } from "../today/useGoalText";

export interface ProgramDay {
  /** 0 or less before Day 1. */
  dayNumber: number;
  phase: ProgramPhase;
}

export interface MilestoneText {
  phaseName(phase: ActivePhase): string;
  /** "Day N of 66 · phase" inside the program; undefined before Day 1. */
  dayLabel(day: ProgramDay): string | undefined;
  phaseEyebrow(celebration: PhaseChangeCelebration): string;
  phaseBody(phase: PhaseChangeCelebration["phase"]): string;
  phaseContinue(dayNumber: number): string;
  timelineA11y(celebration: PhaseChangeCelebration): string;
  cycleEyebrow: string;
  /** Eyebrow when the last chapter's cover is shown: its number and title. */
  cycleChapterEyebrow: string;
  cycleTitle: string;
  /** `forming`: some quest is still forming and goes on to the next cycle. */
  cycleBody(formed: number, forming: boolean): string;
  levelLabel: string;
  doneLabel: string;
  formedLabel: string;
  inProgressLabel: string;
  /** Label of the in-progress card when those quests go on to the next cycle. */
  carryLabel: string;
  inProgressItem(quest: ContinuingQuest): string;
  inProgressEmpty: string;
  start: string;
  startNote: string;
  next: string;
  nextNote: string;
  redoFirst: string;
  redoFirstHint: string;
  back: string;
}

function currentSegment(timeline: readonly PhaseSegment[]): PhaseSegment | undefined {
  return timeline.find((segment) => segment.status === "current") ?? timeline[timeline.length - 1];
}

export function useMilestoneText(): MilestoneText {
  const { t } = useTranslation();
  const goalText = useGoalText();
  const phaseName = (phase: ActivePhase) => t(`milestones.phaseName.${phase}`);

  return {
    phaseName,
    dayLabel: ({ dayNumber, phase }) => {
      if (dayNumber < 1) return undefined;
      if (phase === "after") return t("insight.dayLabelAfter");
      return t("insight.dayLabel", { day: dayNumber, total: PROGRAM_DAYS, phase: phaseName(phase) });
    },
    phaseEyebrow: ({ dayNumber, phaseNumber, phaseCount }) =>
      t("milestones.phase.eyebrow", { day: dayNumber, number: phaseNumber, count: phaseCount }),
    phaseBody: (phase) =>
      phase === "building"
        ? t("milestones.phase.body.building", { days: FOUNDATION_LAST_DAY, max: MAX_NEW_QUESTS })
        : t("milestones.phase.body.consolidation", { last: PROGRAM_DAYS }),
    phaseContinue: (day) => t("milestones.phase.continue", { day }),
    timelineA11y: ({ timeline, phaseCount }) => {
      const segment = currentSegment(timeline);
      if (!segment) return "";
      return t("milestones.phase.timelineA11y", {
        number: timeline.indexOf(segment) + 1,
        count: phaseCount,
        phase: phaseName(segment.phase),
        dayIn: segment.daysIn,
        days: segment.days,
      });
    },
    cycleEyebrow: t("milestones.cycleEnd.eyebrow", { days: PROGRAM_DAYS }),
    cycleChapterEyebrow: t("milestones.cycleEnd.chapterEyebrow", {
      chapter: LAST_STORY_CHAPTER,
      title: t(`chapters.chapter_${LAST_STORY_CHAPTER}.title`),
    }),
    cycleTitle: t("milestones.cycleEnd.title"),
    cycleBody: (count, forming) =>
      t(forming || count === 0 ? "milestones.cycleEnd.body" : "milestones.cycleEnd.bodyNoneForming", {
        count,
      }),
    levelLabel: t("milestones.cycleEnd.levelLabel"),
    doneLabel: t("milestones.cycleEnd.doneLabel"),
    formedLabel: t("milestones.cycleEnd.formedLabel"),
    inProgressLabel: t("milestones.cycleEnd.inProgressLabel"),
    carryLabel: t("milestones.cycleEnd.carryLabel"),
    inProgressItem: (quest) => {
      const frequency = t("review.result.frequency", { count: quest.frequency });
      const goal = quest.goal === null ? null : goalText(quest.goalDisplay, quest.goal, quest.session);
      return t("milestones.cycleEnd.inProgressItem", {
        name: t(`quests.${quest.questId}.name`),
        goal: goal ? t("review.result.goalWithFrequency", { goal, frequency }) : frequency,
      });
    },
    inProgressEmpty: t("milestones.cycleEnd.inProgressEmpty"),
    start: t("milestones.cycleEnd.start"),
    startNote: t("milestones.cycleEnd.startNote"),
    next: t("milestones.cycleEnd.next"),
    nextNote: t("milestones.cycleEnd.nextNote"),
    redoFirst: t("milestones.cycleEnd.redoFirst"),
    redoFirstHint: t("milestones.cycleEnd.redoFirstHint"),
    back: t("milestones.cycleEnd.back"),
  };
}
