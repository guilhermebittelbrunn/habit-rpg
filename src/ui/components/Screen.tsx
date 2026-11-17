import type { Key, ReactNode, Ref } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  type ScrollEvent,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, space } from "../tokens";
import { AppText } from "./AppText";

export interface ScreenProps {
  children?: ReactNode;
  title?: string;
  /** Short label above the title, in the accent color. */
  eyebrow?: string;
  scroll?: boolean;
  /** Pinned below the content, above the bottom safe area: keeps the main action visible while the list scrolls. */
  footer?: ReactNode;
  /** Drawn behind the content and the footer, filling the screen. */
  backdrop?: ReactNode;
  /** Changing it remounts the content (and resets the scroll) while the backdrop and the footer stay. */
  contentKey?: Key;
  /** Centers the content vertically when it is shorter than the screen. */
  centerContent?: boolean;
  /** The content ScrollView, when `scroll` is on. */
  scrollRef?: Ref<ScrollViewInstance>;
  /** Scroll events of the content ScrollView, when `scroll` is on. */
  onScroll?: (event: ScrollEvent) => void;
  /** For screens with text fields: the content and the footer move up with the keyboard. */
  avoidKeyboard?: boolean;
  /** Pinned at the top right, above the content and outside the scroll; read first by assistive tech. */
  accessory?: ReactNode;
}

export function Screen({
  children,
  title,
  eyebrow,
  scroll = false,
  footer,
  backdrop,
  contentKey,
  centerContent = false,
  scrollRef,
  onScroll,
  avoidKeyboard = false,
  accessory,
}: ScreenProps) {
  const content = (
    <>
      {title ? (
        <View style={styles.heading}>
          {eyebrow ? (
            <AppText variant="label" tone="accent" style={styles.eyebrow}>
              {eyebrow}
            </AppText>
          ) : null}
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
        </View>
      ) : null}
      {children}
    </>
  );

  const body = (
    <>
      {scroll ? (
        <ScrollView
          key={contentKey}
          ref={scrollRef}
          onScroll={onScroll}
          scrollEventThrottle={onScroll ? 16 : undefined}
          keyboardShouldPersistTaps={avoidKeyboard ? "handled" : undefined}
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
    </>
  );

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={footer ? ["top", "left", "right", "bottom"] : ["top", "left", "right"]}
    >
      {backdrop ? <View style={[StyleSheet.absoluteFill, styles.backdrop]}>{backdrop}</View> : null}
      {accessory ? <View style={styles.accessory}>{accessory}</View> : null}
      {avoidKeyboard ? (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.fill}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  backdrop: { pointerEvents: "none" },
  accessory: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: space[4],
    paddingTop: space[2],
  },
  content: { padding: space[4], gap: space[4] },
  centered: { flexGrow: 1, justifyContent: "center" },
  centeredFill: { justifyContent: "center" },
  heading: { gap: space[1], marginBottom: space[2] },
  eyebrow: { textTransform: "uppercase" },
  footer: {
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    gap: space[2],
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.background,
  },
});
