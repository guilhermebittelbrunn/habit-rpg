import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { formatDecimal, parseDecimal, parseWholeNumber, sanitizeDecimalText } from "../numberText";
import { colors, DISABLED_OPACITY, MIN_TOUCH_SIZE, radius, space, typography } from "../tokens";
import { AppText } from "./AppText";

export interface NumberFieldProps {
  label: string;
  unit: string;
  value: number | null;
  /** Shown under the field: the range, or why it is optional. */
  hint: string;
  /** Shown instead of the hint once the field lost focus with an invalid value. */
  errorText: string;
  invalid: boolean;
  maxLength: number;
  disabled?: boolean;
  accessibilityLabel: string;
  onChange: (value: number | null) => void;
  /** Decimal places accepted; 0 (default) keeps whole numbers. */
  decimals?: number;
  /** Separator shown in decimal values. Typing accepts "," and ".". */
  decimalSeparator?: string;
}

const DECIMAL_SEPARATOR = /[.,]/;

function decimalText(value: number | null, separator: string): string {
  return value === null ? "" : formatDecimal(value, separator);
}

/**
 * A number field with its unit beside it. Only digits get in, plus one separator when `decimals` allows it; an
 * empty field reports null.
 */
export function NumberField({
  label,
  unit,
  value,
  hint,
  errorText,
  invalid,
  maxLength,
  disabled = false,
  accessibilityLabel,
  onChange,
  decimals = 0,
  decimalSeparator = ".",
}: NumberFieldProps) {
  // Red only after leaving the field: typing the "1" of "170" must not flag an error.
  const [blurred, setBlurred] = useState(false);
  const [focused, setFocused] = useState(false);
  const showError = invalid && blurred;
  const isDecimal = decimals > 0;
  // A decimal field keeps the typed text: "4," must survive until the next digit.
  const [text, setText] = useState(() => decimalText(value, decimalSeparator));
  const [textValue, setTextValue] = useState(value);
  if (isDecimal && value !== textValue) {
    setTextValue(value);
    if (parseDecimal(text) !== value) setText(decimalText(value, decimalSeparator));
  }

  const changeDecimal = (typed: string) => {
    const clean = sanitizeDecimalText(typed, decimals).replace(DECIMAL_SEPARATOR, decimalSeparator);
    const parsed = parseDecimal(clean);
    setText(clean);
    setTextValue(parsed);
    onChange(parsed);
  };

  return (
    <View style={[styles.field, disabled && styles.disabled]}>
      <AppText variant="smallStrong" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </AppText>
      <View style={[styles.box, focused && styles.boxFocused, showError && styles.boxInvalid]}>
        <TextInput
          value={isDecimal ? text : value === null ? "" : String(value)}
          onChangeText={isDecimal ? changeDecimal : (typed) => onChange(parseWholeNumber(typed))}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setBlurred(true);
          }}
          inputMode={isDecimal ? "decimal" : "numeric"}
          keyboardType={isDecimal ? "decimal-pad" : "number-pad"}
          maxLength={maxLength}
          editable={!disabled}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={showError ? errorText : hint}
          aria-invalid={showError}
          selectionColor={colors.accent}
          style={styles.input}
        />
        <AppText tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
          {unit}
        </AppText>
      </View>
      <AppText
        variant={showError ? "smallStrong" : "small"}
        tone={showError ? "danger" : "muted"}
        importantForAccessibility="no"
        accessibilityElementsHidden
      >
        {showError ? errorText : hint}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space[2] },
  disabled: { opacity: DISABLED_OPACITY },
  box: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.sunken,
  },
  boxFocused: { borderColor: colors.accent },
  boxInvalid: { borderColor: colors.danger },
  input: {
    ...typography.bodyStrong,
    fontVariant: ["tabular-nums"],
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_SIZE,
    color: colors.text,
  },
});
