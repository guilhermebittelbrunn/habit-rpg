import { useLayoutEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { withOpacity } from "../color";
import { easeOut, useReducedMotion } from "../motion";
import {
  colors,
  DIALOG_ENTER_SCALE,
  DIALOG_RADIUS,
  ENTER_MS,
  EXIT_MS,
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

/**
 * Centered box over a dimmed screen that asks before an action that replaces data. It grows in from just under
 * full size while it fades, and leaves faster than it came; with reduce motion it only fades.
 */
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
  const progress = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);
  const [entered, setEntered] = useState(false);

  if (visible && !mounted) setMounted(true);

  useLayoutEffect(() => {
    if (!visible) {
      setEntered(false);
      progress.set(
        withTiming(0, { duration: EXIT_MS, easing: easeOut }, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
      return;
    }
    if (!mounted) return;
    // A freshly mounted modal can take longer than the whole entry to paint its first frame; two frames later
    // that frame is on screen and the entry plays in full.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        progress.set(
          withTiming(1, { duration: ENTER_MS, easing: easeOut }, (finished) => {
            if (finished) scheduleOnRN(setEntered, true);
          }),
        );
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [visible, mounted, progress]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const boxStyle = useAnimatedStyle(() => {
    const p = progress.get();
    if (reducedMotion) return { opacity: p };
    return { opacity: p, transform: [{ scale: DIALOG_ENTER_SCALE + (1 - DIALOG_ENTER_SCALE) * p }] };
  });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onCancel}
      aria-label={title}
    >
      <View style={[styles.root, !entered && styles.inert]}>
        <Animated.View style={[StyleSheet.absoluteFill, scrimStyle]} {...hiddenFromAccessibility}>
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
          style={[styles.box, { maxHeight: height * SHEET_MAX_HEIGHT_RATIO }, boxStyle]}
        >
          <ScrollView bounces={false} contentContainerStyle={styles.content}>
            <AppText variant="heading" accessibilityRole="header">
              {title}
            </AppText>
            <View style={styles.paragraphs}>
              {paragraphs.map((text) => (
                <AppText key={text} tone="muted">
                  {text}
                </AppText>
              ))}
            </View>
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
  // While the box grows in or fades out, a tap would land on a scrim or a button the person cannot see well.
  inert: { pointerEvents: "none" },
  scrim: { backgroundColor: withOpacity(colors.background, SHEET_SCRIM_OPACITY) },
  box: {
    backgroundColor: colors.raised,
    borderRadius: DIALOG_RADIUS,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    overflow: "hidden",
  },
  content: { padding: space[5], gap: space[4] },
  paragraphs: { gap: space[2] },
  actions: { gap: space[1], marginTop: space[1] },
});
