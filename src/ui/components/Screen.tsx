import type { Key, ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, space } from "../tokens";
import { AppText } from "./AppText";

export interface ScreenProps {
  children?: ReactNode;
  title?: string;
  scroll?: boolean;
  /** Pinned below the content, above the bottom safe area: keeps the main action visible while the list scrolls. */
  footer?: ReactNode;
  /** Drawn behind the content and the footer, filling the screen. */
  backdrop?: ReactNode;
  /** Changing it remounts the content (and resets the scroll) while the backdrop and the footer stay. */
  contentKey?: Key;
  /** Centers the content vertically when it is shorter than the screen. */
  centerContent?: boolean;
}

export function Screen({
  children,
  title,
  scroll = false,
  footer,
  backdrop,
  contentKey,
  centerContent = false,
}: ScreenProps) {
  const content = (
    <>
      {title ? (
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
      ) : null}
      {children}
    </>
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={footer ? ["top", "left", "right", "bottom"] : ["top", "left", "right"]}
    >
      {backdrop ? <View style={[StyleSheet.absoluteFill, styles.backdrop]}>{backdrop}</View> : null}
      {scroll ? (
        <ScrollView
          key={contentKey}
          style={styles.fill}
          contentContainerStyle={[styles.content, centerContent && styles.centered]}
        >
          {content}
        </ScrollView>
      ) : (
        <View key={contentKey} style={[styles.content, styles.fill, centerContent && styles.centeredFill]}>
          {content}
        </View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  backdrop: { pointerEvents: "none" },
  content: { padding: space[4], gap: space[4] },
  centered: { flexGrow: 1, justifyContent: "center" },
  centeredFill: { justifyContent: "center" },
  title: { marginBottom: space[2] },
  footer: {
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    gap: space[2],
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.background,
  },
});
