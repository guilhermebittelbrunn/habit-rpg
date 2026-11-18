import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { ProfileRepository } from "@/data/repositories/ProfileRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { XpRepository } from "@/data/repositories/XpRepository";
import { formedHabits, profileProgress } from "@/engine/insight";
import type {
  CompanionStage,
  FormedHabit,
  LocalDate,
  Profile,
  ProfileProgress,
  StreakContract,
} from "@/engine/types";
import {
  companionStage,
  keptContract,
  type LevelTier,
  levelTier,
  type ProgramSummary,
  programSummary,
} from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { loadProgramState } from "../today/loadProgramState";

export interface ProfileOverview {
  profile: Profile;
  summary: ProgramSummary;
  /** XP of every program. */
  totalXp: number;
  progress: ProfileProgress;
  /** The character's look for the current level. */
  tier: LevelTier;
  /** The fox's look for the current phase. */
  companion: CompanionStage;
  /** Habits formed in every program. */
  formed: readonly FormedHabit[];
  /** The current program's contract, once its milestone bonus was paid. */
  keptContract: StreakContract | null;
}

type ProfileState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | ({ status: "ready" } & ProfileOverview);

export type ProfileOverviewState = ProfileState & { reload(): void };

async function loadOverview(today: LocalDate): Promise<ProfileOverview | null> {
  const db = await openDatabase();
  const [loaded, stored, totalXp, graduated] = await Promise.all([
    loadProgramState(db),
    new ProfileRepository(db).getLatest(),
    new XpRepository(db).total(),
    new ProgramRepository(db).getGraduatedQuests(),
  ]);
  if (!loaded || !stored) return null;
  const { program, quests, weeks, completions } = loaded;
  const xpEntries = await new XpRepository(db).listByProgram(program.id);
  const summary = programSummary({ program, quests, weeks, completions, today, totalXp });
  return {
    profile: stored.profile,
    summary,
    totalXp,
    progress: profileProgress({ program, quests, weeks, completions, today }),
    tier: levelTier(summary.level.level),
    companion: companionStage(summary.phase),
    formed: formedHabits(graduated),
    keptContract: keptContract(program, xpEntries),
  };
}

/** Level, streak, program day, kept contract, pillars and formed habits, read again when the screen gains focus, the day changes or `reload` runs. */
export function useProfileOverview(today: LocalDate): ProfileOverviewState {
  const [state, setState] = useState<ProfileState>({ status: "loading" });
  const latestRequest = useRef(0);

  // Only the latest read lands: a slow read from before the day changed must not overwrite a newer one.
  const load = useCallback(() => {
    const request = ++latestRequest.current;
    loadOverview(today).then(
      (data) => {
        if (request !== latestRequest.current) return;
        setState(data ? { status: "ready", ...data } : { status: "no_program" });
      },
      (error: unknown) => {
        if (request !== latestRequest.current) return;
        setState({ status: "error", errorCode: toErrorCode(error) });
      },
    );
  }, [today]);

  useFocusEffect(load);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    load();
  }, [load]);

  return { ...state, reload: state.status === "error" ? retry : load };
}
