import { useCallback, useEffect, useRef, useState } from "react";
import type { DayBoard, QuestId } from "@/engine/types";
import { useReducedMotion } from "@/ui/motion";
import { XP_RISE_DURATION_MS } from "@/ui/tokens";
import type { QuestSaved } from "./useQuestActions";

export interface Celebration {
  questId: QuestId;
  xp: number;
}

export interface CompletionFeedback {
  celebrating: Celebration | null;
  onSaved(saved: QuestSaved): void;
  /** Reloads now when a celebration is running and drops it (leaving the day or the tab). */
  flush(): void;
}

interface Running {
  celebration: Celebration;
  /** The board on screen when the quest was completed; a newer board ends the celebration. */
  board: DayBoard | null;
}

/** Holds a just-completed quest on screen while its "+XP" rises, then reloads; with reduce motion, reloads at once. */
export function useCompletionFeedback(reload: () => void, board: DayBoard | null): CompletionFeedback {
  const reducedMotion = useReducedMotion();
  const [running, setRunning] = useState<Running | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestReload = useRef(reload);
  latestReload.current = reload;

  const stopTimer = useCallback((): boolean => {
    if (timer.current === null) return false;
    clearTimeout(timer.current);
    timer.current = null;
    return true;
  }, []);

  useEffect(
    () => () => {
      stopTimer();
    },
    [stopTimer],
  );

  const onSaved = (saved: QuestSaved) => {
    // A second save during a celebration reloads at once: queuing celebrations would keep a stale board up.
    const wasRunning = stopTimer();
    if (saved.kind !== "complete" || reducedMotion || wasRunning) {
      setRunning(null);
      reload();
      return;
    }
    setRunning({ celebration: { questId: saved.questId, xp: saved.xp }, board });
    timer.current = setTimeout(() => {
      timer.current = null;
      latestReload.current();
    }, XP_RISE_DURATION_MS);
  };

  const flush = () => {
    setRunning(null);
    if (stopTimer()) reload();
  };

  const celebrating = running !== null && running.board === board ? running.celebration : null;

  return { celebrating, onSaved, flush };
}
