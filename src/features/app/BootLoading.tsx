import { useTranslation } from "react-i18next";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { colors } from "@/ui/tokens";

export function BootLoading() {
  const { t } = useTranslation();
  return (
    <View style={styles.container} accessibilityLabel={t("common.loading")}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
});
