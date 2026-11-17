import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { parseWholeNumber } from "../numberText";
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
}

/** A whole-number field with its unit beside it. Only digits get in; an empty field reports null. */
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
}: NumberFieldProps) {
  // Red only after leaving the field: typing the "1" of "170" must not flag an error.
  const [blurred, setBlurred] = useState(false);
  const showError = invalid && blurred;

  return (
    <View style={[styles.field, disabled && styles.disabled]}>
      <AppText variant="bodyStrong" importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </AppText>
      <View style={[styles.box, showError && styles.boxInvalid]}>
        <TextInput
          value={value === null ? "" : String(value)}
          onChangeText={(text) => onChange(parseWholeNumber(text))}
          onBlur={() => setBlurred(true)}
          inputMode="numeric"
          keyboardType="number-pad"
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
        variant="small"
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
  field: { gap: space[1] },
  disabled: { opacity: DISABLED_OPACITY },
  box: {
    minHeight: MIN_TOUCH_SIZE,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  boxInvalid: { borderColor: colors.danger },
  input: {
    ...typography.body,
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_SIZE,
    color: colors.text,
  },
});
