import { useLayoutEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { withOpacity } from "../color";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
import {
  colors,
  DIALOG_RADIUS,
  SHEET_ENTER_DURATION_MS,
  SHEET_ENTER_EASING,
  SHEET_ENTER_OFFSET,
  SHEET_MAX_HEIGHT_RATIO,
  SHEET_SCRIM_OPACITY,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import { Button } from "./Button";
import { hiddenFromAccessibility } from "./Scene";

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  /** One text block per paragraph, in order. */
  paragraphs: readonly string[];
  confirmLabel: string;
  cancelLabel: string;
  /** primary by default; danger for an action that erases data. */
  confirmVariant?: "primary" | "danger";
  onConfirm(): void;
  /** Cancel button, scrim tap, Esc on the web, VoiceOver escape. */
  onCancel(): void;
}

const [x1, y1, x2, y2] = SHEET_ENTER_EASING;
const ENTER_EASING = Easing.bezier(x1, y1, x2, y2);

/** Centered box over a dimmed screen that asks before an action that replaces data. */
export function ConfirmDialog({
  visible,
  title,
  paragraphs,
  confirmLabel,
  cancelLabel,
  confirmVariant = "primary",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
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

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [SHEET_ENTER_OFFSET, 0] });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onCancel}
      aria-label={title}
    >
      <View style={[styles.root, !entered && styles.entering]}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: progress }]} {...hiddenFromAccessibility}>
          <Pressable
            style={[StyleSheet.absoluteFill, styles.scrim]}
            onPress={onCancel}
            {...hiddenFromAccessibility}
          />
        </Animated.View>
        <Animated.View
          role="alertdialog"
          aria-modal
          accessibilityViewIsModal
          accessibilityLabel={title}
          onAccessibilityEscape={onCancel}
          style={[
            styles.box,
            { maxHeight: height * SHEET_MAX_HEIGHT_RATIO, opacity: progress, transform: [{ translateY }] },
          ]}
        >
          <ScrollView bounces={false} contentContainerStyle={styles.content}>
            <AppText variant="heading" accessibilityRole="header">
              {title}
            </AppText>
            {paragraphs.map((text) => (
              <AppText key={text} tone="muted">
                {text}
              </AppText>
            ))}
            <View style={styles.actions}>
              <Button variant={confirmVariant} label={confirmLabel} onPress={onConfirm} />
              <Button variant="ghost" label={cancelLabel} onPress={onCancel} />
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", paddingHorizontal: space[6] },
  // Until the box has appeared, a tap would land on a scrim or a button the person cannot see yet.
  entering: { pointerEvents: "none" },
  scrim: { backgroundColor: withOpacity(colors.background, SHEET_SCRIM_OPACITY) },
  box: {
    padding: space[5],
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: DIALOG_RADIUS,
  },
  content: { gap: space[3] },
  actions: { gap: space[1] },
});
