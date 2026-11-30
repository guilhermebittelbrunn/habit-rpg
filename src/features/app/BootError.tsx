import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { ErrorCode } from "@/i18n/errors";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { colors, SCREEN_GUTTER, space } from "@/ui/tokens";

export interface BootErrorProps {
  errorCode: ErrorCode;
  onRetry: () => void;
}

export function BootError({ errorCode, onRetry }: BootErrorProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <AppText accessibilityRole="alert" style={styles.message}>
        {t(`errors.${errorCode}`)}
      </AppText>
      <View style={styles.action}>
        <Button label={t("common.retry")} onPress={onRetry} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space[6],
    padding: SCREEN_GUTTER,
    backgroundColor: colors.background,
  },
  message: { textAlign: "center" },
  action: { alignSelf: "stretch" },
});
