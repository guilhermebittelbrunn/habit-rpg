import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withOpacity } from "../color";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
import {
  colors,
  radius,
  SHEET_ENTER_DURATION_MS,
  SHEET_ENTER_EASING,
  SHEET_ENTER_OFFSET,
  SHEET_HANDLE_HEIGHT,
  SHEET_HANDLE_WIDTH,
  SHEET_MAX_HEIGHT_RATIO,
  SHEET_SCRIM_OPACITY,
  space,
} from "../tokens";
import { hiddenFromAccessibility } from "./Scene";

export interface SheetProps {
  visible: boolean;
  /** Dialog name for assistive tech. */
  accessibilityLabel: string;
  /** Scrim tap, Esc on the web, VoiceOver escape. */
  onClose(): void;
  /** false while a write runs: the sheet stays open. Default true. */
  dismissible?: boolean;
  /** Text fields inside: the sheet rises with the keyboard and taps reach the buttons while it is up. */
  avoidKeyboard?: boolean;
  children: ReactNode;
}

const [x1, y1, x2, y2] = SHEET_ENTER_EASING;
const ENTER_EASING = Easing.bezier(x1, y1, x2, y2);

/** Panel rising from the bottom over a dimmed screen; closes on a scrim tap, Esc or the VoiceOver escape. */
export function Sheet({
  visible,
  accessibilityLabel,
  onClose,
  dismissible = true,
  avoidKeyboard = false,
  children,
}: SheetProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  const [entered, setEntered] = useState(false);

  useLayoutEffect(() => {
    if (!visible) {
      progress.setValue(0);
      setEntered(false);
      return;
    }
    if (reducedMotion) {
      progress.setValue(1);
      setEntered(true);
      return;
    }
    let enter: Animated.CompositeAnimation | null = null;
    // The timing clock starts on start(). A freshly mounted modal can take longer than the whole entry to paint
    // its first frame, so starting here jumps straight to the end; two frames later that frame is on screen.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        enter = Animated.timing(progress, {
          toValue: 1,
          duration: SHEET_ENTER_DURATION_MS,
          easing: ENTER_EASING,
          useNativeDriver: NATIVE_DRIVER,
        });
        enter.start(({ finished }) => {
          if (finished) setEntered(true);
        });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      enter?.stop();
    };
  }, [visible, reducedMotion, progress]);

  const close = () => {
    if (dismissible) onClose();
  };
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [SHEET_ENTER_OFFSET, 0] });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={close}
      aria-label={accessibilityLabel}
    >
      <KeyboardAvoidingView
        enabled={avoidKeyboard}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.root, !entered && styles.entering]}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]} {...hiddenFromAccessibility}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.scrim]}
            onPress={close}
            {...hiddenFromAccessibility}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onAccessibilityEscape={close}
          style={[
            styles.sheet,
            {
              maxHeight: height * SHEET_MAX_HEIGHT_RATIO,
              paddingBottom: space[8] + insets.bottom,
              opacity: progress,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={styles.handle} {...hiddenFromAccessibility} />
          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps={avoidKeyboard ? "handled" : undefined}
            contentContainerStyle={styles.content}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "flex-end" },
  // Until the sheet has risen, a tap would land on a scrim or a button the person cannot see yet.
  entering: { pointerEvents: "none" },
  scrim: { backgroundColor: withOpacity(colors.background, SHEET_SCRIM_OPACITY) },
  sheet: {
    gap: space[4],
    paddingTop: space[2] + 2,
    paddingHorizontal: space[4],
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  handle: {
    alignSelf: "center",
    width: SHEET_HANDLE_WIDTH,
    height: SHEET_HANDLE_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },
  content: { gap: space[4] },
});
