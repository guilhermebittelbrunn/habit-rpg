import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import { AppMark, AppText, colors, space } from "@/ui";

export function AppOpening() {
  const { t } = useTranslation();
  return (
    <View style={styles.container} accessibilityLabel={t("common.loading")}>
      <View style={styles.center}>
        <AppMark />
        <AppText variant="title">{t("common.appName")}</AppText>
      </View>
      <AppText variant="label" tone="muted" style={styles.footer}>
        {t("boot.programDays", { count: PROGRAM_DAYS })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: space[6] },
  footer: { textAlign: "center", textTransform: "uppercase", paddingBottom: space[10] },
});
