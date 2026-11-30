import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { withOpacity } from "../color";
import { easeOut, useReducedMotion } from "../motion";
import {
  colors,
  EXIT_MS,
  radius,
  SCREEN_GUTTER,
  SHEET_DISMISS_DISTANCE,
  SHEET_DISMISS_VELOCITY,
  SHEET_HANDLE_HEIGHT,
  SHEET_HANDLE_WIDTH,
  SHEET_MAX_HEIGHT_RATIO,
  SHEET_SCRIM_OPACITY,
  SHEET_SPRING,
  space,
} from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

export interface SheetProps {
  visible: boolean;
  /** Dialog name for assistive tech. */
  accessibilityLabel: string;
  /** Scrim tap, a flick down on the handle, Esc on the web, VoiceOver escape. */
  onClose(): void;
  /** false while a write runs: the sheet stays open. Default true. */
  dismissible?: boolean;
  /** Text fields inside: the sheet rises with the keyboard and taps reach the buttons while it is up. */
  avoidKeyboard?: boolean;
  children: ReactNode;
}

const MS_PER_SECOND = 1000;
/** Dragging the sheet up past its resting place moves it this fraction of the finger: a rubber band, not a wall. */
const OVERDRAG_RESISTANCE = 0.15;
/** Tall enough to grab with a thumb even though the bar drawn in it is 5 pt. */
const HANDLE_HIT_HEIGHT = 28;

/** Panel rising from the bottom over a dimmed screen; a scrim tap or a flick down on its handle closes it. */
export function Sheet({
  visible,
  accessibilityLabel,
  onClose,
  dismissible = true,
  avoidKeyboard = false,
  children,
}: SheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [sheetHeight, setSheetHeight] = useState(0);
  const [entered, setEntered] = useState(false);
  const offset = useSharedValue(windowHeight);
  const travel = sheetHeight || windowHeight;
  const rising = useRef(false);

  useEffect(() => {
    if (!visible) {
      offset.set(windowHeight);
      setEntered(false);
      rising.current = false;
      return;
    }
    // Content growing or the keyboard squeezing an open sheet changes its height; that must not replay the entry.
    if (sheetHeight === 0 || rising.current) return;
    rising.current = true;
    if (reducedMotion) {
      offset.set(0);
      setEntered(true);
      return;
    }
    offset.set(sheetHeight);
    offset.set(withSpring(0, SHEET_SPRING, (finished) => finished && scheduleOnRN(setEntered, true)));
  }, [visible, sheetHeight, reducedMotion, windowHeight, offset]);

  const dismiss = () => {
    if (!dismissible) return;
    if (reducedMotion) {
      onClose();
      return;
    }
    offset.set(
      withTiming(travel, { duration: EXIT_MS, easing: easeOut }, (finished) => {
        if (finished) scheduleOnRN(onClose);
      }),
    );
  };

  const pan = usePanGesture({
    enabled: dismissible,
    activeOffsetY: [-8, 8],
    onUpdate: (event) => {
      "worklet";
      const y = event.translationY;
      offset.set(y < 0 ? y * OVERDRAG_RESISTANCE : y);
    },
    onDeactivate: (event) => {
      "worklet";
      const speed = event.velocityY / MS_PER_SECOND;
      if (event.translationY > SHEET_DISMISS_DISTANCE || speed > SHEET_DISMISS_VELOCITY) {
        scheduleOnRN(dismiss);
        return;
      }
      offset.set(withSpring(0, { ...SHEET_SPRING, velocity: event.velocityY }));
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: offset.get() }] }));
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), [0, travel], [1, 0], "clamp"),
  }));

  const onLayout = (event: LayoutChangeEvent) => {
    const measured = Math.round(event.nativeEvent.layout.height);
    if (measured !== sheetHeight) setSheetHeight(measured);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={dismiss}
      aria-label={accessibilityLabel}
    >
      <GestureHandlerRootView style={styles.fill}>
        <KeyboardAvoidingView
          enabled={avoidKeyboard}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={[styles.root, !entered && styles.entering]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, scrimStyle]} {...hiddenFromAccessibility}>
            <Pressable
              style={[StyleSheet.absoluteFill, styles.scrim]}
              onPress={dismiss}
              {...hiddenFromAccessibility}
            />
          </Animated.View>
          <Animated.View
            onLayout={onLayout}
            accessibilityViewIsModal
            accessibilityLabel={accessibilityLabel}
            onAccessibilityEscape={dismiss}
            style={[
              styles.sheet,
              { maxHeight: windowHeight * SHEET_MAX_HEIGHT_RATIO, paddingBottom: space[8] + insets.bottom },
              sheetStyle,
            ]}
          >
            <GestureDetector gesture={pan}>
              <View style={styles.handleZone} {...hiddenFromAccessibility}>
                <View style={styles.handle} />
              </View>
            </GestureDetector>
            <ScrollView
              bounces={false}
              overScrollMode="never"
              keyboardShouldPersistTaps={avoidKeyboard ? "handled" : undefined}
              contentContainerStyle={styles.content}
            >
              {children}
            </ScrollView>
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  root: { flex: 1, justifyContent: "flex-end" },
  // Until the sheet has risen, a tap would land on a scrim or a button the person cannot see yet.
  entering: { pointerEvents: "none" },
  scrim: { backgroundColor: withOpacity(colors.background, SHEET_SCRIM_OPACITY) },
  sheet: {
    gap: space[3],
    paddingHorizontal: SCREEN_GUTTER,
    backgroundColor: colors.raised,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  handleZone: {
    height: HANDLE_HIT_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
  },
  handle: {
    width: SHEET_HANDLE_WIDTH,
    height: SHEET_HANDLE_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.borderStrong,
  },
  content: { gap: space[4] },
});
