import { type ReactNode, useEffect } from "react";
import {
  type AccessibilityActionEvent,
  ActivityIndicator,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { withOpacity } from "../color";
import { CheckIcon, MinusIcon, UndoIcon } from "../icons/QuestIcons";
import { easeOut, useReducedMotion } from "../motion";
import {
  CHECK_POP_DURATION_MS,
  CHECK_POP_PEAK_AT,
  CHECK_POP_SCALES,
  CHECK_PRESS_SCALE,
  colors,
  PRESS_IN_MS,
  PRESS_OUT_MS,
  QUEST_CARD_PRESS_SCALE,
  QUEST_CHECK_BORDER_OPACITY,
  QUEST_CHECK_FILL_OPACITY,
  QUEST_CHECK_SIZE,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";
import { PressableScale } from "./PressableScale";
import { ProgressBar } from "./ProgressBar";

export interface QuestCardCheck {
  /** complete: todo quest; undo: done quest; unskip: skipped quest. */
  kind: "complete" | "undo" | "unskip";
  accessibilityLabel: string;
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
}

export interface QuestCardLongPress {
  /** Name of the custom VoiceOver action. */
  accessibilityLabel: string;
  accessibilityHint: string;
  onLongPress: () => void;
}

export interface QuestCheckProps {
  check: QuestCardCheck;
  /** QUEST_CHECK_SIZE on the scene card, MIN_TOUCH_SIZE in a chain row. */
  size?: number;
  /** Plays the pop once when it turns true; skipped with reduce motion. */
  popping?: boolean;
}

const [POP_FROM, POP_PEAK, POP_TO] = CHECK_POP_SCALES;
const POP_IN_MS = CHECK_POP_DURATION_MS * CHECK_POP_PEAK_AT;
const POP_OUT_MS = CHECK_POP_DURATION_MS - POP_IN_MS;

export function QuestCheck({ check, size = QUEST_CHECK_SIZE, popping = false }: QuestCheckProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const done = check.kind === "undo";
  const iconColor = done ? colors.background : colors.text;
  const inactive = check.disabled || check.loading;
  // A check that is saving or celebrating ignores taps but keeps its full color.
  const dimmed = check.disabled && !check.loading && !popping;

  useEffect(() => {
    if (!popping || reducedMotion) return;
    scale.set(
      withSequence(
        withTiming(POP_FROM, { duration: 0 }),
        withTiming(POP_PEAK, { duration: POP_IN_MS, easing: easeOut }),
        withTiming(POP_TO, { duration: POP_OUT_MS, easing: easeOut }),
      ),
    );
    return () => {
      cancelAnimation(scale);
      scale.set(1);
    };
  }, [popping, reducedMotion, scale]);

  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View style={popStyle}>
      <PressableScale
        onPress={inactive ? undefined : check.onPress}
        disabled={dimmed}
        scaleTo={CHECK_PRESS_SCALE}
        accessibilityRole="button"
        accessibilityLabel={check.accessibilityLabel}
        // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React
        // Native maps aria-* onto the same native state.
        aria-checked={done}
        aria-busy={check.loading}
        aria-disabled={inactive}
        style={[styles.check, { width: size, height: size }, done ? styles.checkDone : styles.checkOpen]}
        pressedStyle={done ? styles.checkDonePressed : styles.checkOpenPressed}
      >
        {check.loading ? (
          <ActivityIndicator color={iconColor} />
        ) : check.kind === "unskip" ? (
          <UndoIcon color={iconColor} />
        ) : (
          <CheckIcon color={iconColor} />
        )}
      </PressableScale>
    </Animated.View>
  );
}

export interface QuestAmountButton {
  accessibilityLabel: string;
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
}

export interface QuestCardAmount {
  /** Share of the day's goal already recorded, from 0 to 1. */
  progress: number;
  /** Adds one step; with it the controls take the place of the check. */
  add?: QuestAmountButton & { label: string };
  /** Removes the last step; left out while nothing is recorded. */
  remove?: QuestAmountButton;
}

/** Bar of a quest that accepts partial amounts. The line next to it already reads the amount aloud. */
export function QuestAmountBar({ progress }: { progress: number }) {
  return (
    <View style={styles.bar}>
      <ProgressBar value={progress} />
    </View>
  );
}

interface AmountButtonProps {
  button: QuestAmountButton;
  size: number;
  children: ReactNode;
}

function AmountButton({ button, size, children }: AmountButtonProps) {
  const inactive = button.disabled || button.loading;
  return (
    <PressableScale
      onPress={inactive ? undefined : button.onPress}
      disabled={button.disabled && !button.loading}
      scaleTo={CHECK_PRESS_SCALE}
      accessibilityRole="button"
      accessibilityLabel={button.accessibilityLabel}
      aria-busy={button.loading}
      aria-disabled={inactive}
      style={[styles.check, styles.checkOpen, styles.amountButton, { minWidth: size, height: size }]}
      pressedStyle={styles.checkOpenPressed}
    >
      {button.loading ? <ActivityIndicator color={colors.text} /> : children}
    </PressableScale>
  );
}

export interface QuestAmountControlsProps {
  amount: QuestCardAmount;
  /** QUEST_CHECK_SIZE on the scene card, MIN_TOUCH_SIZE in a chain row. */
  size?: number;
}

/** "−" and "+250 ml" in the place of the check, for a quest done in steps. */
export function QuestAmountControls({ amount, size = QUEST_CHECK_SIZE }: QuestAmountControlsProps) {
  const { add, remove } = amount;
  if (!add) return null;
  return (
    <View style={styles.amountControls}>
      {remove ? (
        <AmountButton button={remove} size={size}>
          <MinusIcon color={colors.text} />
        </AmountButton>
      ) : null}
      <AmountButton button={add} size={size}>
        <AppText variant="numeric">{add.label}</AppText>
      </AmountButton>
    </View>
  );
}

const SKIP_ACTION = "skip";

export interface QuestCardOpen {
  /** Read by VoiceOver; mentions the long press when the quest can also be skipped. */
  accessibilityHint: string;
  onPress: () => void;
}

/** Press handlers that sink a whole quest card or row while its text block is held. */
export interface QuestPressFeedback {
  onPressIn(): void;
  onPressOut(): void;
}

export interface QuestPressAreaProps {
  /** A tap opens the quest. */
  open?: QuestCardOpen;
  longPress?: QuestCardLongPress;
  /** Given by the card that sinks as a whole; without it the text block sinks on its own. */
  feedback?: QuestPressFeedback;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Text block of a quest, read as one element: a tap opens the quest; holding it opens the skip, also offered as
 * a VoiceOver action.
 */
export function QuestPressArea({ open, longPress, feedback, style, children }: QuestPressAreaProps) {
  if (!open && !longPress) {
    return (
      <View accessible style={style}>
        {children}
      </View>
    );
  }

  const onAccessibilityAction = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === SKIP_ACTION) longPress?.onLongPress();
  };

  return (
    <PressableScale
      accessible
      accessibilityRole={open ? "button" : undefined}
      onPress={open?.onPress}
      onLongPress={longPress?.onLongPress}
      onPressIn={feedback?.onPressIn}
      onPressOut={feedback?.onPressOut}
      scaleTo={feedback ? 1 : undefined}
      accessibilityHint={open?.accessibilityHint ?? longPress?.accessibilityHint}
      accessibilityActions={
        longPress ? [{ name: SKIP_ACTION, label: longPress.accessibilityLabel }] : undefined
      }
      onAccessibilityAction={longPress ? onAccessibilityAction : undefined}
      style={style}
    >
      {children}
    </PressableScale>
  );
}

/**
 * Sinks a quest card or chain row while its text block is held, so the whole surface answers the touch and not
 * just the words. Reduce motion leaves the surface still; the text block dims instead.
 */
export function useQuestPressFeedback() {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: reducedMotion ? 1 : 1 - progress.get() * (1 - QUEST_CARD_PRESS_SCALE) }],
  }));

  const feedback: QuestPressFeedback = {
    onPressIn: () => progress.set(withTiming(1, { duration: PRESS_IN_MS, easing: easeOut })),
    onPressOut: () => progress.set(withTiming(0, { duration: PRESS_OUT_MS, easing: easeOut })),
  };

  return { style, feedback };
}

const styles = StyleSheet.create({
  check: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  checkOpen: {
    backgroundColor: withOpacity(colors.text, QUEST_CHECK_FILL_OPACITY),
    borderColor: withOpacity(colors.text, QUEST_CHECK_BORDER_OPACITY),
  },
  checkOpenPressed: { backgroundColor: withOpacity(colors.text, QUEST_CHECK_BORDER_OPACITY) },
  checkDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkDonePressed: { backgroundColor: colors.accentDeep, borderColor: colors.accentDeep },
  bar: { marginTop: space[1] },
  amountControls: { flexDirection: "row", alignItems: "center", gap: space[2] },
  amountButton: { paddingHorizontal: space[3] },
});
