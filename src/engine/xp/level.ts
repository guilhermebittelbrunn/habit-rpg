import { LEVEL_MIN, LEVEL_TIER_START_LEVELS, LEVEL_XP_FACTOR } from "../constants";

/** Total XP needed to reach a level. Level 1 is where everyone starts, with 0 XP. */
export function xpForLevel(level: number): number {
  return level <= LEVEL_MIN ? 0 : LEVEL_XP_FACTOR * level ** 2;
}

export function levelForXp(totalXp: number): number {
  let level = LEVEL_MIN;
  while (xpForLevel(level + 1) <= totalXp) level += 1;
  return level;
}

export interface LevelProgress {
  level: number;
  /** XP earned inside the current level. */
  levelXp: number;
  /** XP the current level spans until the next one. */
  nextLevelXp: number;
}

export function levelProgress(totalXp: number): LevelProgress {
  const level = levelForXp(totalXp);
  return {
    level,
    levelXp: totalXp - xpForLevel(level),
    nextLevelXp: xpForLevel(level + 1) - xpForLevel(level),
  };
}

export type LevelTier = 1 | 2 | 3 | 4;

/** The character's look for a level: a new tier opens at levels 5, 9 and 13. */
export function levelTier(level: number): LevelTier {
  const opened = LEVEL_TIER_START_LEVELS.filter((start) => start <= level).length;
  return Math.max(1, opened) as LevelTier;
}
