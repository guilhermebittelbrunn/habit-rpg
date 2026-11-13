import { type ReactNode, useEffect, useRef } from "react";
import {
  type AccessibilityActionEvent,
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import { withOpacity } from "../color";
import { CheckIcon, MinusIcon, UndoIcon } from "../icons/QuestIcons";
import { NATIVE_DRIVER, useReducedMotion } from "../motion";
import {
  CHECK_POP_DURATION_MS,
  CHECK_POP_PEAK_AT,
  CHECK_POP_SCALES,
  colors,
  DISABLED_OPACITY,
  PRESSED_OPACITY,
  QUEST_CHECK_BORDER_OPACITY,
  QUEST_CHECK_FILL_OPACITY,
  QUEST_CHECK_SIZE,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";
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
const POP_EASING = Easing.out(Easing.quad);

export function QuestCheck({ check, size = QUEST_CHECK_SIZE, popping = false }: QuestCheckProps) {
  const reducedMotion = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const done = check.kind === "undo";
  const iconColor = done ? colors.background : colors.text;
  const inactive = check.disabled || check.loading;

  useEffect(() => {
    if (!popping || reducedMotion) return;
    scale.setValue(POP_FROM);
    const pop = Animated.sequence([
      Animated.timing(scale, {
        toValue: POP_PEAK,
        duration: POP_IN_MS,
        easing: POP_EASING,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(scale, {
        toValue: POP_TO,
        duration: POP_OUT_MS,
        easing: POP_EASING,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    pop.start();
    return () => {
      pop.stop();
      scale.setValue(1);
    };
  }, [popping, reducedMotion, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={check.onPress}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityLabel={check.accessibilityLabel}
        // aria-* instead of accessibilityState: react-native-web ignores accessibilityState, and React
        // Native maps aria-* onto the same native state. `disabled` already reports the disabled state.
        aria-checked={done}
        aria-busy={check.loading}
        style={({ pressed }) => [
          styles.check,
          { width: size, height: size },
          done ? styles.checkDone : styles.checkOpen,
          pressed && styles.pressed,
          check.disabled && !check.loading && !popping && styles.disabled,
        ]}
      >
        {check.loading ? (
          <ActivityIndicator color={iconColor} />
        ) : check.kind === "unskip" ? (
          <UndoIcon color={iconColor} />
        ) : (
          <CheckIcon color={iconColor} />
        )}
      </Pressable>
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

/** Bar of a quest that accepts partial amounts. The mono line next to it already reads the amount aloud. */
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
  return (
    <Pressable
      onPress={button.onPress}
      disabled={button.disabled || button.loading}
      accessibilityRole="button"
      accessibilityLabel={button.accessibilityLabel}
      aria-busy={button.loading}
      style={({ pressed }) => [
        styles.check,
        styles.checkOpen,
        styles.amountButton,
        { minWidth: size, height: size },
        pressed && styles.pressed,
        button.disabled && !button.loading && styles.disabled,
      ]}
    >
      {button.loading ? <ActivityIndicator color={colors.text} /> : children}
    </Pressable>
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
        <AppText variant="label">{add.label}</AppText>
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

export interface QuestPressAreaProps {
  /** A tap opens the quest. */
  open?: QuestCardOpen;
  longPress?: QuestCardLongPress;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Text block of a quest, read as one element: a tap opens the quest; holding it opens the skip, also offered as
 * a VoiceOver action.
 */
export function QuestPressArea({ open, longPress, style, children }: QuestPressAreaProps) {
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
    <Pressable
      accessible
      accessibilityRole={open ? "button" : undefined}
      onPress={open?.onPress}
      onLongPress={longPress?.onLongPress}
      accessibilityHint={open?.accessibilityHint ?? longPress?.accessibilityHint}
      accessibilityActions={
        longPress ? [{ name: SKIP_ACTION, label: longPress.accessibilityLabel }] : undefined
      }
      onAccessibilityAction={longPress ? onAccessibilityAction : undefined}
      style={style}
    >
      {children}
    </Pressable>
  );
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
  checkDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  pressed: { opacity: PRESSED_OPACITY },
  disabled: { opacity: DISABLED_OPACITY },
  bar: { marginTop: space[1] },
  amountControls: { flexDirection: "row", alignItems: "center", gap: space[2] },
  amountButton: { paddingHorizontal: space[3] },
});
