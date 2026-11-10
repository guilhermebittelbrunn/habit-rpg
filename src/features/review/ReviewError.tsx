import { useTranslation } from "react-i18next";
import type { ErrorCode } from "@/i18n/errors";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Screen } from "@/ui/components/Screen";

export interface ReviewErrorProps {
  errorCode: ErrorCode;
  onRetry(): void;
  onGoToday(): void;
}

export function ReviewError({ errorCode, onRetry, onGoToday }: ReviewErrorProps) {
  const { t } = useTranslation();

  return (
    <Screen>
      <AppText accessibilityRole="alert">{t(`errors.${errorCode}`)}</AppText>
      <Button label={t("common.retry")} onPress={onRetry} />
      <Button variant="secondary" label={t("review.error.goToday")} onPress={onGoToday} />
    </Screen>
  );
}
