import { useSyncExternalStore } from "react";
import { AccessibilityInfo, Platform } from "react-native";

/** react-native-web has no native animation module and only warns when asked for it. */
export const NATIVE_DRIVER = Platform.OS !== "web";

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
