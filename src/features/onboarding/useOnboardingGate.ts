import { useCallback, useEffect, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { AnswersRepository } from "@/data/repositories/AnswersRepository";
import { ProgramRepository } from "@/data/repositories/ProgramRepository";
import { needsContract } from "@/engine/xp";
import type { ErrorCode } from "@/i18n/errors";
import { toLocalDate } from "../app/localDate";
import { toErrorCode } from "../app/toErrorCode";

type GateState =
  | { status: "loading" }
  | { status: "ready"; hasProgram: boolean; hasDraft: boolean; needsContract: boolean }
  | { status: "error"; errorCode: ErrorCode };

export type OnboardingGate = GateState & { retry(): void };

/**
 * First use goes to the welcome; once a program is saved, the app opens on Today, or on the contract while the
 * program has none. A draft next to a program is a retake of the questionnaire in progress.
 */
export function useOnboardingGate(): OnboardingGate {
  const [state, setState] = useState<GateState>({ status: "loading" });

  const check = useCallback(() => {
    setState({ status: "loading" });
    openDatabase()
      .then((db) =>
        Promise.all([new ProgramRepository(db).getLatest(), new AnswersRepository(db).getDraft()]),
      )
      .then(
        ([program, draft]) =>
          setState({
            status: "ready",
            hasProgram: program !== null,
            hasDraft: draft !== null,
            needsContract: program !== null && needsContract(program, toLocalDate(new Date())),
          }),
        (error: unknown) => setState({ status: "error", errorCode: toErrorCode(error) }),
      );
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  return { ...state, retry: check };
}
