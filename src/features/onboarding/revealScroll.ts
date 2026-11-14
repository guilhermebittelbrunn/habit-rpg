export type RevealStep = { kind: "stay" } | { kind: "scroll"; y: number } | { kind: "unmeasured" };

export interface RevealInput {
  /** Top of the target inside the scroll content. */
  top: number;
  height: number;
  scrollOffset: number;
  viewportHeight: number;
  margin: number;
}

/** Smallest offset that brings the target's bottom `margin` above the end of the viewport. Never scrolls up. */
export function revealScroll({ top, height, scrollOffset, viewportHeight, margin }: RevealInput): RevealStep {
  const measured =
    [top, height, scrollOffset, viewportHeight].every(Number.isFinite) && height > 0 && viewportHeight > 0;
  if (!measured) return { kind: "unmeasured" };
  const y = top + height + margin - viewportHeight;
  return y > scrollOffset ? { kind: "scroll", y } : { kind: "stay" };
}
