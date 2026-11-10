import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform } from "react-native";
import { parseAnchorTimeOverrides, serializeAnchorTimeOverrides } from "@/data/mappers/anchorTimesMapper";
import { openDatabase } from "@/data/openDatabase";
import { SETTINGS_KEYS, SettingsRepository } from "@/data/repositories/SettingsRepository";
import { ANCHORS, type Anchor } from "@/engine/questionnaire";
import { resolveAnchorTimes, shiftAnchorTime, withAnchorTime } from "@/engine/reminders";
import type { AnchorTimeOverrides, ClockMinutes } from "@/engine/types";
import type { ErrorCode } from "@/i18n/errors";
import { toErrorCode } from "../app/toErrorCode";
import { getNotificationScheduler, type ReminderPermission } from "./scheduler";
import { type ReminderSyncResult, requestReminderSync, subscribeReminderSync } from "./syncReminders";

export interface AnchorTimeRow {
  anchor: Anchor;
  minutes: ClockMinutes;
}

export interface ReminderSettings {
  /** null while loading. */
  permission: ReminderPermission | null;
  sync: ReminderSyncResult | null;
  isRequesting: boolean;
  canOpenSystemSettings: boolean;
  /** In `ANCHORS` order; the defaults until the saved times are read. */
  anchors: readonly AnchorTimeRow[];
  anchorsReady: boolean;
  savingAnchor: Anchor | null;
  anchorErrorCode: ErrorCode | null;
  enable(): Promise<void>;
  openSystemSettings(): void;
  shift(anchor: Anchor, direction: -1 | 1): Promise<void>;
}

function permissionOf(result: ReminderSyncResult): ReminderPermission | null {
  if (result.status === "not_allowed") return result.permission;
  return result.status === "error" ? null : "granted";
}

async function readOverrides(): Promise<AnchorTimeOverrides> {
  const db = await openDatabase();
  return parseAnchorTimeOverrides(await new SettingsRepository(db).get(SETTINGS_KEYS.anchorTimes));
}

export function useReminderSettings(): ReminderSettings {
  const [permission, setPermission] = useState<ReminderPermission | null>(null);
  const [sync, setSync] = useState<ReminderSyncResult | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const [overrides, setOverrides] = useState<AnchorTimeOverrides | null>(null);
  const [savingAnchor, setSavingAnchor] = useState<Anchor | null>(null);
  const [anchorErrorCode, setAnchorErrorCode] = useState<ErrorCode | null>(null);
  const requestingRef = useRef(false);
  const savingRef = useRef(false);
  const overridesRef = useRef<AnchorTimeOverrides | null>(null);
  const writeCountRef = useRef(0);

  useEffect(
    () =>
      subscribeReminderSync((result) => {
        setSync(result);
        const synced = permissionOf(result);
        if (synced) setPermission(synced);
      }),
    [],
  );

  const load = useCallback(() => {
    const writesAtStart = writeCountRef.current;
    getNotificationScheduler()
      .getPermission()
      .then(setPermission, () => setPermission("unavailable"));
    readOverrides().then(
      (stored) => {
        // A save that started after this read already holds newer times.
        if (writeCountRef.current !== writesAtStart) return;
        overridesRef.current = stored;
        setOverrides(stored);
      },
      (error: unknown) => setAnchorErrorCode(toErrorCode(error)),
    );
    void requestReminderSync();
  }, []);

  useFocusEffect(load);

  // The person may have changed the permission in the iPhone Settings meanwhile.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") load();
    });
    return () => subscription.remove();
  }, [load]);

  async function enable(): Promise<void> {
    if (requestingRef.current) return;
    requestingRef.current = true;
    setIsRequesting(true);
    try {
      const answer = await getNotificationScheduler().requestPermission();
      setPermission(answer);
      if (answer === "granted") await requestReminderSync();
    } catch {
      setPermission("unavailable");
    } finally {
      requestingRef.current = false;
      setIsRequesting(false);
    }
  }

  async function shift(anchor: Anchor, direction: -1 | 1): Promise<void> {
    const before = overridesRef.current;
    if (savingRef.current || before === null) return;
    savingRef.current = true;
    writeCountRef.current += 1;
    setSavingAnchor(anchor);
    setAnchorErrorCode(null);
    try {
      const minutes = shiftAnchorTime(resolveAnchorTimes(before)[anchor], direction);
      const after = withAnchorTime(before, anchor, minutes);
      const db = await openDatabase();
      await new SettingsRepository(db).set(
        SETTINGS_KEYS.anchorTimes,
        serializeAnchorTimeOverrides(after),
        new Date(),
      );
      overridesRef.current = after;
      setOverrides(after);
      void requestReminderSync();
    } catch (error) {
      setAnchorErrorCode(toErrorCode(error));
    } finally {
      savingRef.current = false;
      setSavingAnchor(null);
    }
  }

  const times = resolveAnchorTimes(overrides ?? {});

  return {
    permission,
    sync,
    isRequesting,
    canOpenSystemSettings: Platform.OS === "ios",
    anchors: ANCHORS.map((anchor) => ({ anchor, minutes: times[anchor] })),
    anchorsReady: overrides !== null,
    savingAnchor,
    anchorErrorCode,
    enable,
    openSystemSettings: () => {
      void Linking.openSettings();
    },
    shift,
  };
}
