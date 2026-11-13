import { useTranslation } from "react-i18next";
import {
  ADVANCE_MIN_RATE,
  DAY_STREAK_MIN_RATE,
  GRADUATION_MIN_AUTOMATICITY,
  GRADUATION_WEEKS,
  LEVEL_TIER_START_LEVELS,
} from "@/engine/constants";
import type { Attribute, QuestId, StreakContract } from "@/engine/types";
import type { CelebrationKind, GraduationSlot, LevelProgress, LevelUpCelebration } from "@/engine/xp";

const PERCENT = 100;

export interface LevelStanding {
  totalXp: number;
  progress: LevelProgress;
}

export interface CelebrationText {
  continueLabel: string;
  a11y(kind: CelebrationKind): string;
  dayEyebrow(dayNumber: number, totalDays: number): string;
  dayTitle: string;
  dayBody(questCount: number): string;
  dayXpLabel: string;
  dayXpValue(xp: number): string;
  dayXpSplit(quests: number, bonus: number): string;
  streakLabel: string;
  streakUnit(streak: number): string;
  streakA11y(streak: number): string;
  /** "Level N", or "Level N reached" when the level screen comes next. */
  dayLevel(level: number, reached: boolean): string;
  xpTotal(totalXp: number): string;
  toNext(standing: LevelStanding): string;
  levelA11y(standing: LevelStanding): string;
  seeLevel(level: number): string;
  levelEyebrow: string;
  levelTitle(level: number): string;
  /** `newLook`: the tier has a portrait of its own to show. */
  levelBody(celebration: LevelUpCelebration, newLook: boolean): string;
  nextLevel(standing: LevelStanding): string;
  attributeShort(attribute: Attribute): string;
  attributeA11y(attribute: Attribute, value: number): string;
  graduationEyebrow: string;
  questName(questId: QuestId): string;
  graduationBody: string;
  bonusLabel: string;
  bonusValue(xp: number): string;
  slotLabel: string;
  /** The quest that took the slot, or "Free". */
  slotValue(slot: GraduationSlot): string;
  slotDetail(slot: GraduationSlot): string;
  milestoneEyebrow: string;
  milestoneTitle(days: number): string;
  milestoneBody: string;
  milestonePill(days: StreakContract): string;
  milestonePillA11y(days: StreakContract, reached: boolean): string;
  milestoneBonusLabel: string;
  milestoneBonusValue(xp: number): string;
}

const xpToNext = ({ progress }: LevelStanding) => progress.nextLevelXp - progress.levelXp;
const nextLevelXp = (standing: LevelStanding) => standing.totalXp + xpToNext(standing);

export function useCelebrationText(): CelebrationText {
  const { t } = useTranslation();

  return {
    continueLabel: t("celebrate.continue"),
    a11y: (kind) => {
      if (kind === "day_complete") return t("celebrate.day.a11y");
      if (kind === "level_up") return t("celebrate.level.a11y");
      if (kind === "streak_milestone") return t("celebrate.milestone.a11y");
      if (kind === "phase_change") return t("milestones.phase.a11y");
      return t("celebrate.graduation.a11y");
    },
    dayEyebrow: (day, total) => t("celebrate.day.eyebrow", { day, total }),
    dayTitle: t("celebrate.day.title"),
    dayBody: (count) => t("celebrate.day.body", { count }),
    dayXpLabel: t("celebrate.day.xpLabel"),
    dayXpValue: (xp) => t("celebrate.day.xpValue", { xp }),
    dayXpSplit: (quests, bonus) => t("celebrate.day.xpSplit", { quests, bonus }),
    streakLabel: t("celebrate.day.streakLabel"),
    streakUnit: (count) => t("celebrate.day.streakUnit", { count }),
    streakA11y: (count) => t("celebrate.day.streakA11y", { count }),
    dayLevel: (level, reached) =>
      reached ? t("celebrate.day.levelReached", { level }) : t("celebrate.day.level", { level }),
    xpTotal: (xp) => t("celebrate.day.xpTotal", { xp }),
    toNext: (standing) =>
      t("celebrate.day.toNext", { xp: xpToNext(standing), level: standing.progress.level + 1 }),
    levelA11y: (standing) =>
      t("celebrate.day.levelA11y", {
        xp: standing.totalXp,
        next: nextLevelXp(standing),
        level: standing.progress.level + 1,
      }),
    seeLevel: (level) => t("celebrate.day.seeLevel", { level }),
    levelEyebrow: t("celebrate.level.eyebrow"),
    levelTitle: (level) => t("celebrate.level.title", { level }),
    levelBody: (celebration, newLook) => {
      if (!celebration.opensTier) return t("celebrate.level.body");
      const values = { tier: celebration.tier, tiers: LEVEL_TIER_START_LEVELS.length };
      return newLook ? t("celebrate.level.newTierLook", values) : t("celebrate.level.newTier", values);
    },
    nextLevel: (standing) =>
      t("celebrate.level.next", { level: standing.progress.level + 1, xp: nextLevelXp(standing) }),
    attributeShort: (attribute) => t(`celebrate.level.attributeShort.${attribute}`),
    attributeA11y: (attribute, value) =>
      t("celebrate.level.attributeA11y", { attribute: t(`attributes.${attribute}`), value }),
    graduationEyebrow: t("celebrate.graduation.eyebrow"),
    questName: (questId) => t(`quests.${questId}.name`),
    graduationBody: t("celebrate.graduation.body", {
      min: GRADUATION_MIN_AUTOMATICITY,
      weeks: GRADUATION_WEEKS,
      rate: Math.round(ADVANCE_MIN_RATE * PERCENT),
    }),
    bonusLabel: t("celebrate.graduation.bonusLabel"),
    bonusValue: (xp) => t("celebrate.graduation.bonusValue", { xp }),
    slotLabel: t("celebrate.graduation.slotLabel"),
    slotValue: (slot) =>
      slot.kind === "filled" ? t(`quests.${slot.questId}.name`) : t("celebrate.graduation.slotFree"),
    slotDetail: (slot) =>
      slot.kind === "filled"
        ? t("celebrate.graduation.slotStarts", { week: slot.weekNumber })
        : t("celebrate.graduation.slotNone"),
    milestoneEyebrow: t("celebrate.milestone.eyebrow"),
    milestoneTitle: (count) => t("celebrate.milestone.title", { count }),
    milestoneBody: t("celebrate.milestone.body", { percent: Math.round(DAY_STREAK_MIN_RATE * PERCENT) }),
    milestonePill: (days) => t("celebrate.milestone.pill", { days }),
    milestonePillA11y: (days, reached) =>
      reached
        ? t("celebrate.milestone.pillReachedA11y", { count: days })
        : t("celebrate.milestone.pillOpenA11y", { count: days }),
    milestoneBonusLabel: t("celebrate.milestone.bonusLabel"),
    milestoneBonusValue: (xp) => t("celebrate.milestone.bonusValue", { xp }),
  };
}
