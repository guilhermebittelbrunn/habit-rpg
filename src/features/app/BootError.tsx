import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import type { ErrorCode } from "@/i18n/errors";
import { Button } from "@/ui/components/Button";
import { colors, space, typography } from "@/ui/tokens";

export interface BootErrorProps {
  errorCode: ErrorCode;
  onRetry: () => void;
}

export function BootError({ errorCode, onRetry }: BootErrorProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text accessibilityRole="alert" style={styles.message}>
        {t(`errors.${errorCode}`)}
      </Text>
      <Button label={t("common.retry")} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: space[4],
    padding: space[6],
    backgroundColor: colors.background,
  },
  message: {
    color: colors.text,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    textAlign: "center",
  },
});
