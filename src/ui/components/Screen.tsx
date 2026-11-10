import type { ReactNode } from "react";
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
}

export function Screen({ children, title, scroll = false, footer, backdrop }: ScreenProps) {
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
        <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
          {content}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{content}</View>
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
