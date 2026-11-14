import { useRef } from "react";
import type { HostInstance, ScrollEvent, ScrollViewInstance } from "react-native";
import { space } from "@/ui/tokens";
import { revealScroll } from "./revealScroll";

const REVEAL_MARGIN = space[4];

/** Scrolls a screen just enough to show something that opened below the visible area. */
export function useScrollReveal() {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);

  const onScroll = (event: ScrollEvent) => {
    offset.current = event.nativeEvent.contentOffset.y;
  };

  /** `atEnd` marks a target on the last card: it scrolls to the end of the content, padding included. */
  const reveal = (target: HostInstance | null, atEnd: boolean) => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const toEnd = () => scroll.scrollToEnd({ animated: true });
    const fallback = () => {
      if (atEnd) toEnd();
    };
    const content = scroll.getInnerViewRef();
    if (!target || !content) return fallback();
    // On the web, onLayout only fires on resize, so a card pushed down by another keeps a stale y.
    // Measuring against the content view when the picker opens gives its position on both platforms.
    scroll.measure((_x, _y, _width, viewportHeight) => {
      target.measureLayout(
        content,
        (_left, top, _targetWidth, height) => {
          const step = revealScroll({
            top,
            height,
            scrollOffset: offset.current,
            viewportHeight,
            margin: REVEAL_MARGIN,
          });
          if (step.kind === "unmeasured") return fallback();
          if (step.kind === "stay") return;
          if (atEnd) toEnd();
          else scroll.scrollTo({ y: step.y, animated: true });
        },
        fallback,
      );
    });
  };

  return { scrollRef, onScroll, reveal };
}
