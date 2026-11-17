import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { type BodyQuestion, bodyAnswerOf, type MeasureRange } from "@/engine/questionnaire";
import type { BodyMeasure } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { NumberField } from "@/ui/components/NumberField";
import { digitsFor } from "@/ui/numberText";
import { space } from "@/ui/tokens";

export interface BodyFieldsProps {
  question: BodyQuestion;
  value: unknown;
  invalid: Readonly<Record<BodyMeasure, boolean>>;
  disabled?: boolean;
  onChange: (field: BodyMeasure, value: number | null) => void;
}

/** Optional height and weight under the activity list of B8, with what they are used for. */
export function BodyFields({ question, value, invalid, disabled = false, onChange }: BodyFieldsProps) {
  const { t } = useTranslation();
  const answer = bodyAnswerOf(value);

  const field = (
    measure: BodyMeasure,
    range: MeasureRange,
    labels: { label: string; unit: string; a11y: string },
  ) => {
    const bounds = { min: range.min, max: range.max, unit: labels.unit };
    return (
      <NumberField
        label={labels.label}
        unit={labels.unit}
        value={answer[measure] ?? null}
        hint={t("questionnaire.body.range", bounds)}
        errorText={t("questionnaire.body.outOfRange", bounds)}
        invalid={invalid[measure]}
        maxLength={digitsFor(range.max)}
        disabled={disabled}
        accessibilityLabel={labels.a11y}
        onChange={(next) => onChange(measure, next)}
      />
    );
  };

  return (
    <View style={styles.fields}>
      <AppText tone="muted">{t("questionnaire.body.privacy")}</AppText>
      <View style={styles.row}>
        <View style={styles.cell}>
          {field("heightCm", question.height, {
            label: t("questionnaire.body.height"),
            unit: t("questionnaire.body.cm"),
            a11y: t("questionnaire.body.heightA11y"),
          })}
        </View>
        <View style={styles.cell}>
          {field("weightKg", question.weight, {
            label: t("questionnaire.body.weight"),
            unit: t("questionnaire.body.kg"),
            a11y: t("questionnaire.body.weightA11y"),
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { gap: space[3] },
  row: { flexDirection: "row", gap: space[3] },
  cell: { flex: 1, minWidth: 0 },
});
