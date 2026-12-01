import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const supported = Platform.OS === "ios" || Platform.OS === "android";

function fire(run: () => Promise<void>): void {
  if (!supported) return;
  run().catch(() => undefined);
}

/**
 * One tap per meaning, fired in the same frame as the visual change and never as the only feedback:
 * many people have system haptics off.
 */
export const haptics = {
  /** A value ticked to the next step: an option picked, a segment changed, a scale moved. */
  selection: () => fire(() => Haptics.selectionAsync()),
  /** Something landed: a quest checked, a sheet caught its detent. */
  light: () => fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A deliberate, heavier commit: signing the contract, removing a quest. */
  medium: () => fire(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** The day closed, a level went up, a habit graduated. */
  success: () => fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** A save failed or an entry was refused. */
  error: () => fire(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
} as const;

export type HapticKind = keyof typeof haptics;
