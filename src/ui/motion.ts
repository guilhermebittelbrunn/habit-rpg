import { useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { Easing, FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
import {
  EASE_IN_OUT,
  EASE_OUT,
  EASE_SHEET,
  ENTER_MS,
  ENTER_RISE,
  EXIT_MS,
  STAGGER_DELAYS_MS,
} from "./tokens";

let reducedMotion = false;
let listening = false;
const listeners = new Set<() => void>();

function setReducedMotion(value: boolean): void {
  if (value === reducedMotion) return;
  reducedMotion = value;
  for (const listener of listeners) listener();
}

// One app-wide listener: react-native-web keys its listeners by the handler's source text, so per-component
// handlers that print the same would overwrite each other and leak.
function subscribe(listener: () => void): () => void {
  if (!listening) {
    listening = true;
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion, () => undefined);
    AccessibilityInfo.addEventListener("reduceMotionChanged", setReducedMotion);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const readReducedMotion = () => reducedMotion;

/** The person's "reduce motion" setting; false until the first read resolves. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, readReducedMotion, readReducedMotion);
}

const [outX1, outY1, outX2, outY2] = EASE_OUT;
const [moveX1, moveY1, moveX2, moveY2] = EASE_IN_OUT;
const [sheetX1, sheetY1, sheetX2, sheetY2] = EASE_SHEET;

/** Reanimated curves for the `EASE_*` tokens. The built-in easings are too soft for UI. */
export const easeOut = Easing.bezier(outX1, outY1, outX2, outY2);
export const easeInOut = Easing.bezier(moveX1, moveY1, moveX2, moveY2);
export const easeSheet = Easing.bezier(sheetX1, sheetY1, sheetX2, sheetY2);

export function staggerDelay(index: number): number {
  const last = STAGGER_DELAYS_MS.length - 1;
  return STAGGER_DELAYS_MS[Math.min(Math.max(0, index), last)] ?? 0;
}

/**
 * Entrance for a block the first time a screen opens: a short rise with a fade. Reduce motion keeps only the fade,
 * because the change of content still needs explaining.
 */
export function enterFrom(index: number, reducedMotion: boolean) {
  const delay = staggerDelay(index);
  // On the web Reanimated treats a builder with initial values as a custom animation and pins the block with
  // `position: absolute` while it runs, so neighbours overlap; the preset fade keeps it in the flow.
  if (reducedMotion || Platform.OS === "web") return FadeIn.duration(ENTER_MS).delay(delay);
  return FadeInDown.duration(ENTER_MS)
    .delay(delay)
    .easing(easeOut)
    .withInitialValues({ opacity: 0, transform: [{ translateY: ENTER_RISE }] });
}

export const exitFade = FadeOut.duration(EXIT_MS);
