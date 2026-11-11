import { type Href, router } from "expo-router";

/** Back to where the screen came from; a URL opened directly has nowhere to go back to. */
export function leaveTo(fallback: Href): void {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
