import { useTranslation } from "react-i18next";
import { PILLAR_SCALE } from "@/engine/constants";
import type {
  CompanionStage,
  Pillar,
  Profile,
  ProfileProgress,
  ResetType,
  StreakContract,
} from "@/engine/types";
import type { LevelProgress } from "@/engine/xp";

export interface ProfileText {
  levelTitle(level: LevelProgress): string;
  /** "2,400 XP". */
  levelXp(totalXp: number): string;
  /** "Level 8 · 2,560": the next level and the total XP it starts at. */
  levelNext(level: LevelProgress, totalXp: number): string;
  levelA11y(level: LevelProgress, totalXp: number): string;
  /** "Starter type": the class badge above the level. */
  resetType(type: ResetType): string;
  dayLabel: string;
  dayValue(progress: ProfileProgress): string;
  dayA11y(progress: ProfileProgress): string;
  doneLabel: string;
  doneValue(progress: ProfileProgress): string;
  doneA11y(progress: ProfileProgress): string;
  pillarsLabel: string;
  pillarsScale: string;
  pillarLabel(pillar: Pillar, focus: boolean): string;
  pillarA11y(pillar: Pillar, value: number, focus: boolean): string;
  /** Reset type and focus, at the head of the formed habits. */
  formedMeta(profile: Profile): string;
  /** "Contract kept": above the kept contract's streak on the profile. */
  contractLabel: string;
  contractValue(days: StreakContract): string;
  contractA11y(days: StreakContract): string;
  /** "Companion": above the companion's name on the profile. */
  companionLabel: string;
  companionName: string;
  companionStage(stage: CompanionStage): string;
  companionA11y(stage: CompanionStage): string;
}

const nextLevelXp = (level: LevelProgress, totalXp: number) => totalXp + level.nextLevelXp - level.levelXp;

export function useProfileText(): ProfileText {
  const { t } = useTranslation();

  return {
    levelTitle: (level) => t("profile.level.title", { level: level.level }),
    levelXp: (totalXp) => t("profile.level.xp", { xp: totalXp }),
    levelNext: (level, totalXp) =>
      t("profile.level.next", { level: level.level + 1, xp: nextLevelXp(level, totalXp) }),
    levelA11y: (level, totalXp) =>
      t("profile.level.a11y", {
        level: level.level,
        xp: totalXp,
        next: level.level + 1,
        nextXp: nextLevelXp(level, totalXp),
      }),
    resetType: (type) => t("profile.resetType", { type: t(`resetTypes.${type}`) }),
    dayLabel: t("profile.day.label"),
    dayValue: ({ dayNumber, totalDays }) => t("profile.day.value", { day: dayNumber, total: totalDays }),
    dayA11y: ({ dayNumber, totalDays }) => t("profile.day.a11y", { day: dayNumber, total: totalDays }),
    doneLabel: t("profile.done.label"),
    doneValue: ({ doneCount }) => t("profile.done.value", { done: doneCount }),
    doneA11y: ({ doneCount }) => t("profile.done.a11y", { count: doneCount }),
    pillarsLabel: t("profile.pillars.label"),
    pillarsScale: t("profile.pillars.scale", { max: PILLAR_SCALE }),
    pillarLabel: (pillar, focus) => {
      const name = t(`pillars.${pillar}`);
      return focus ? t("profile.pillars.focusName", { pillar: name }) : name;
    },
    pillarA11y: (pillar, value, focus) =>
      t(focus ? "profile.pillars.focusA11y" : "profile.pillars.rowA11y", {
        pillar: t(`pillars.${pillar}`),
        value,
        max: PILLAR_SCALE,
      }),
    formedMeta: (profile) =>
      t("profile.formed.meta", {
        type: t(`resetTypes.${profile.resetType}`),
        pillar: t(`pillars.${profile.focus}`),
      }),
    contractLabel: t("profile.contract.label"),
    contractValue: (days) => t("profile.contract.value", { days }),
    contractA11y: (days) => t("profile.contract.a11y", { days }),
    companionLabel: t("profile.companion.label"),
    companionName: t("companion.name"),
    companionStage: (stage) => t(`companion.stage.${stage}`),
    companionA11y: (stage) =>
      t("profile.companion.a11y", { name: t("companion.name"), stage: t(`companion.stage.${stage}`) }),
  };
}
