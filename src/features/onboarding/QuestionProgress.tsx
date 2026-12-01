import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { QUESTION_PROGRESS_HEIGHT, space } from "@/ui/tokens";
import { LanguageToggle } from "./LanguageToggle";

export interface QuestionProgressProps {
  position: number;
  total: number;
}

/**
 * Counter, language and a thin bar, pinned above the questions. It stays mounted while the questions change, so
 * the bar moves from the last value to the next instead of refilling from zero.
 */
export function QuestionProgress({ position, total }: QuestionProgressProps) {
  const { t } = useTranslation();
  const counter = { current: position, total };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <AppText variant="numeric" tone="muted" importantForAccessibility="no" accessibilityElementsHidden>
          {t("questionnaire.progress", counter)}
        </AppText>
        <LanguageToggle />
      </View>
      <ProgressBar
        value={position / total}
        height={QUESTION_PROGRESS_HEIGHT}
        accessibilityLabel={t("questionnaire.progressA11y", counter)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: space[2] },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
});
