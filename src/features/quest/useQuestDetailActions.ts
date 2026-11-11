import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/ui/motion";
import { XP_RISE_DURATION_MS } from "@/ui/tokens";
import { type QuestActions, type QuestSaved, useQuestActions } from "../today/useQuestActions";

export interface QuestDetailActions {
  actions: QuestActions;
  /** XP rising over the Complete button before the screen leaves; null otherwise. */
  celebratingXp: number | null;
  /** A write is running or the screen is about to leave: the buttons stay off. */
  busy: boolean;
}

export interface QuestDetailActionsOptions {
  reload(): void;
  leave(): void;
}

/**
 * Writes of the quest screen. Completing shows the "+XP" and goes back (at once with reduce motion), skipping goes
 * back, undoing stays and reloads.
 */
export function useQuestDetailActions(options: QuestDetailActionsOptions): QuestDetailActions {
  const reducedMotion = useReducedMotion();
  const [celebratingXp, setCelebratingXp] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
    };
  }, []);

  // A write that ends after the person already went back must not navigate a second time.
  const onSaved = (saved: QuestSaved) => {
    if (!mounted.current) return;
    if (saved.kind === "complete" && !reducedMotion) {
      setCelebratingXp(saved.xp);
      timer.current = setTimeout(() => {
        timer.current = null;
        if (mounted.current) latest.current.leave();
      }, XP_RISE_DURATION_MS);
      return;
    }
    if (saved.kind === "complete" || saved.kind === "skip") latest.current.leave();
    else latest.current.reload();
  };

  const actions = useQuestActions(onSaved);

  return { actions, celebratingXp, busy: actions.isSaving || celebratingXp !== null };
}
