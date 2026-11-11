import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { checkinPromptDue } from "@/engine/progression";
import type { DayAccess, Energy, LocalDate } from "@/engine/types";
import { useCelebrations } from "@/state/celebrations";

export interface CheckinPromptInput {
  today: LocalDate;
  /** null while the selected day is loading. */
  access: DayAccess | null;
  energy: Energy | null;
  todoCount: number;
}

export interface CheckinPromptState {
  /** The check-in sheet should open on its own now. */
  due: boolean;
  /** Records today's offer; called when the sheet closes, is skipped or is answered. */
  dismiss(): void;
}

type Stored = { status: "loading" } | { status: "ready"; promptedOn: LocalDate | null };

async function readPromptedOn(): Promise<LocalDate | null> {
  const db = await openDatabase();
  return new SettingsRepository(db).get(SETTINGS_KEYS.checkinPromptedOn);
}

async function writePromptedOn(today: LocalDate): Promise<void> {
  const db = await openDatabase();
  await new SettingsRepository(db).set(SETTINGS_KEYS.checkinPromptedOn, today, new Date());
}

/**
 * Whether the energy check-in opens on its own. It waits while a celebration is queued, so it never covers one. The
 * offered day lives in the database so the sheet stays closed after iOS ends the app in the background; a failed read
 * keeps it closed rather than blocking Today.
 */
export function useCheckinPrompt({
  today,
  access,
  energy,
  todoCount,
}: CheckinPromptInput): CheckinPromptState {
  const [stored, setStored] = useState<Stored>({ status: "loading" });
  const [dismissedOn, setDismissedOn] = useState<LocalDate | null>(null);
  const celebrating = useCelebrations((state) => state.queue.length > 0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      readPromptedOn().then(
        (promptedOn) => {
          if (active) setStored({ status: "ready", promptedOn });
        },
        () => {
          if (active) setStored({ status: "ready", promptedOn: today });
        },
      );
      return () => {
        active = false;
      };
    }, [today]),
  );

  const promptedOn = dismissedOn === today ? today : stored.status === "ready" ? stored.promptedOn : null;
  const due =
    !celebrating &&
    stored.status === "ready" &&
    access !== null &&
    checkinPromptDue({ access, energy, promptedOn, today, todoCount });

  const dismiss = () => {
    setDismissedOn(today);
    writePromptedOn(today).catch(() => undefined);
  };

  return { due, dismiss };
}
