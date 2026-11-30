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
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { colors, SCREEN_GUTTER, space } from "../tokens";
import { AppText } from "./AppText";
import { hiddenFromAccessibility, useGradientId } from "./Scene";

/** Height of the fade that lets content slide under the pinned footer instead of hitting a line. */
const FOOTER_FADE_HEIGHT = 28;

function FooterFade() {
  const id = useGradientId("screenFooterFade");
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
          <AppText variant="title" accessibilityRole="header" style={styles.title}>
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
      {footer ? (
        <View style={styles.footer}>
          <FooterFade />
          {footer}
        </View>
      ) : null}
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
    paddingHorizontal: SCREEN_GUTTER,
    paddingTop: space[2],
  },
  content: { paddingHorizontal: SCREEN_GUTTER, paddingTop: space[4], paddingBottom: space[8], gap: space[5] },
  centered: { flexGrow: 1, justifyContent: "center" },
  centeredFill: { justifyContent: "center" },
  heading: { gap: space[2], marginBottom: space[1] },
  eyebrow: { textTransform: "uppercase" },
  title: { maxWidth: 560 },
  footer: {
    paddingHorizontal: SCREEN_GUTTER,
    paddingTop: space[2],
    paddingBottom: space[3],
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
