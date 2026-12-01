import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { colors, QUEST_HERO_HEIGHT, QUEST_HERO_OVERLAP, SCREEN_GUTTER, space } from "../tokens";
import { hiddenFromAccessibility, useGradientId } from "./Scene";

/** Height of the fade that lets content slide under the pinned footer instead of hitting a line. */
const FOOTER_FADE_HEIGHT = 28;

function FooterFade() {
  const id = useGradientId("heroFooterFade");
  return (
    <View style={styles.footerFade} {...hiddenFromAccessibility}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export interface HeroScreenProps {
  /** Fills the top QUEST_HERO_HEIGHT, behind the status bar. */
  hero: ReactNode;
  /** Controls over the hero, kept below the top safe area. */
  overlay?: ReactNode;
  /** Pinned below the content, above the bottom safe area. */
  footer?: ReactNode;
  children: ReactNode;
}

/** Screen with a scene at the top: the content rises over its bottom edge and scrolls with it. */
export function HeroScreen({ hero, overlay, footer, children }: HeroScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingLeft: insets.left, paddingRight: insets.right }]}>
      <ScrollView style={styles.fill} contentContainerStyle={!footer && { paddingBottom: insets.bottom }}>
        <View style={styles.hero}>
          {hero}
          {overlay ? <View style={[styles.overlay, { top: insets.top + space[2] }]}>{overlay}</View> : null}
        </View>
        <View style={styles.content}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space[3] }]}>
          <FooterFade />
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  hero: { height: QUEST_HERO_HEIGHT },
  overlay: {
    position: "absolute",
    left: SCREEN_GUTTER,
    right: SCREEN_GUTTER,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  content: {
    marginTop: -QUEST_HERO_OVERLAP,
    paddingHorizontal: SCREEN_GUTTER,
    paddingBottom: space[8],
    gap: space[5],
  },
  footer: {
    paddingHorizontal: SCREEN_GUTTER,
    paddingTop: space[2],
    gap: space[2],
    backgroundColor: colors.background,
  },
  footerFade: {
    position: "absolute",
    left: 0,
    right: 0,
    top: -FOOTER_FADE_HEIGHT,
    height: FOOTER_FADE_HEIGHT,
    pointerEvents: "none",
  },
});
