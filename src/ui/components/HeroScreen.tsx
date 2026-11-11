import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, QUEST_HERO_HEIGHT, QUEST_HERO_OVERLAP, space } from "../tokens";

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
          {overlay ? <View style={[styles.overlay, { top: insets.top + space[4] }]}>{overlay}</View> : null}
        </View>
        <View style={styles.content}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + space[3] }]}>{footer}</View>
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
    left: space[4],
    right: space[4],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  content: {
    marginTop: -QUEST_HERO_OVERLAP,
    paddingHorizontal: space[4],
    paddingBottom: space[6],
    gap: space[5],
  },
  footer: {
    paddingHorizontal: space[4],
    paddingTop: space[3],
    gap: space[2],
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.background,
  },
});
