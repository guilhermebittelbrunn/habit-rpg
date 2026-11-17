import { create } from "zustand";
import type { WeekReviewInput } from "@/engine/progression";
import type { PendingReview, QuestDecision, QuestId, QuestNotes, ShadowChange } from "@/engine/types";

/** The review input as read from storage; the notes come from the person. */
export type ReviewBaseInput = Omit<WeekReviewInput, "notes">;

export interface LoadedReview {
  programId: number;
  pending: PendingReview;
  input: ReviewBaseInput;
  /** Vice shadows that changed stage in the reviewed week, before hiding the quests that graduate. */
  shadowChanges: readonly ShadowChange[];
}

/**
 * "Not now" holds only while the review can still be deferred; leaving a review that failed to load holds
 * for the rest of the session, so a persistent error does not trap the person between Today and the review.
 */
export interface ReviewDeferral {
  weekNumber: number;
  anyDay: boolean;
}

interface ReviewSessionState {
  deferral: ReviewDeferral | null;
  loaded: LoadedReview | null;
  notes: Partial<Record<QuestId, QuestNotes>>;
  decisions: Partial<Record<QuestId, QuestDecision>>;
  acceptSuggestion: boolean;
  /** Keeps notes and choices when the same week is opened again in the session. */
  start(loaded: LoadedReview): void;
  setNote(questId: QuestId, field: keyof QuestNotes, value: number): void;
  decide(questId: QuestId, decision: QuestDecision): void;
  setAcceptSuggestion(value: boolean): void;
  defer(deferral: ReviewDeferral): void;
  finish(): void;
}

const EMPTY_NOTES: QuestNotes = { automaticity: null, liking: null };

export const useReviewSession = create<ReviewSessionState>()((set) => ({
  deferral: null,
  loaded: null,
  notes: {},
  decisions: {},
  acceptSuggestion: false,
  start: (loaded) =>
    set((state) => {
      const sameWeek =
        state.loaded?.programId === loaded.programId &&
        state.loaded.pending.weekNumber === loaded.pending.weekNumber;
      return sameWeek ? { loaded } : { loaded, notes: {}, decisions: {}, acceptSuggestion: false };
    }),
  setNote: (questId, field, value) =>
    set((state) => ({
      notes: { ...state.notes, [questId]: { ...(state.notes[questId] ?? EMPTY_NOTES), [field]: value } },
    })),
  decide: (questId, decision) => set((state) => ({ decisions: { ...state.decisions, [questId]: decision } })),
  setAcceptSuggestion: (acceptSuggestion) => set({ acceptSuggestion }),
  defer: (deferral) => set({ deferral }),
  finish: () => set({ deferral: null, loaded: null, notes: {}, decisions: {}, acceptSuggestion: false }),
}));
