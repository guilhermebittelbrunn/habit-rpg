import { getLocales } from "expo-localization";
import { useCallback, useEffect, useState } from "react";
import { openDatabase } from "@/data/openDatabase";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import i18n from "@/i18n";
import type { ErrorCode } from "@/i18n/errors";
import { resolveInitialLanguage } from "@/i18n/languages";
import { usePreferences } from "@/state/preferences";
import { loadFonts } from "./loadFonts";
import { toErrorCode } from "./toErrorCode";

type BootstrapState = { status: "loading" } | { status: "ready" } | { status: "error"; errorCode: ErrorCode };

export interface AppBootstrap {
  status: BootstrapState["status"];
  errorCode: ErrorCode | null;
  retry(): void;
}

async function bootstrap(): Promise<void> {
  // A font that fails to load falls back to the system font; it must not block the app.
  const fontsLoaded = loadFonts().catch(() => undefined);
  const deviceTags = getLocales().map((locale) => locale.languageTag);
  // Applied before opening the database so a database error is shown in the device language.
  await i18n.changeLanguage(resolveInitialLanguage(null, deviceTags));
  const db = await openDatabase();
  const saved = await new SettingsRepository(db).get(SETTINGS_KEYS.language);
  const language = resolveInitialLanguage(saved, deviceTags);
  if (language !== i18n.language) await i18n.changeLanguage(language);
  usePreferences.getState().setLanguage(language);
  await fontsLoaded;
}

export function useAppBootstrap(): AppBootstrap {
  const [state, setState] = useState<BootstrapState>({ status: "loading" });

  const run = useCallback(() => {
    setState({ status: "loading" });
    bootstrap().then(
      () => setState({ status: "ready" }),
      (error: unknown) => setState({ status: "error", errorCode: toErrorCode(error) }),
    );
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  return {
    status: state.status,
    errorCode: state.status === "error" ? state.errorCode : null,
    retry: run,
  };
}
