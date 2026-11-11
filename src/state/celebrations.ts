import { create } from "zustand";
import type { CelebrationEvent } from "@/engine/xp";

export interface QueuedCelebration {
  id: number;
  event: CelebrationEvent;
  /** Epoch ms from which it may show; a completion waits for its "+XP" to rise first. */
  showAt: number;
}

interface CelebrationQueueState {
  queue: readonly QueuedCelebration[];
  enqueue(events: readonly CelebrationEvent[], delayMs: number): void;
  /** Removes one celebration; a second call for the same one does nothing. */
  dismiss(id: number): void;
}

let nextId = 1;

/**
 * Celebrations waiting to show, in order. Kept in memory only: the "already shown" marks are written when they are
 * queued, so a celebration still queued when iOS ends the app is lost rather than shown twice.
 */
export const useCelebrations = create<CelebrationQueueState>()((set) => ({
  queue: [],
  enqueue: (events, delayMs) => {
    if (events.length === 0) return;
    const showAt = Date.now() + delayMs;
    const queued = events.map((event) => ({ id: nextId++, event, showAt }));
    set((state) => ({ queue: [...state.queue, ...queued] }));
  },
  dismiss: (id) => set((state) => ({ queue: state.queue.filter((item) => item.id !== id) })),
}));
