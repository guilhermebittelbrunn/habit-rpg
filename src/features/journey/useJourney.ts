import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import type { LocalDate } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { type JourneyData, loadJourney } from "./loadJourney";

type JourneyState =
  | { status: "loading" }
  | { status: "error"; errorCode: ErrorCode }
  | { status: "no_program" }
  | ({ status: "ready" } & JourneyData);

export type Journey = JourneyState & { reload(): void };

/** The three regions of the latest program, read again when the screen gains focus, the day changes or `reload` runs. */
export function useJourney(today: LocalDate): Journey {
  const [state, setState] = useState<JourneyState>({ status: "loading" });
  const latestRequest = useRef(0);

  // Only the latest read lands: a slow read from before the day changed must not overwrite a newer one.
  const load = useCallback(() => {
    const request = ++latestRequest.current;
    openDatabase()
      .then((db) => loadJourney(db, today))
      .then(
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
