import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import type { ErrorCode } from "@/i18n/errors";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Screen } from "@/ui/components/Screen";
import { needsAnswerReview } from "./useOnboardingInputs";

export interface OnboardingErrorProps {
  errorCode: ErrorCode;
  onRetry: () => void;
}

/** Invalid answers send the person back to the questionnaire; anything else offers a retry. */
export function OnboardingError({ errorCode, onRetry }: OnboardingErrorProps) {
  const { t } = useTranslation();
  const review = needsAnswerReview(errorCode);
  return (
    <Screen
      centerContent
      footer={
        review ? (
          <Button
            label={t("onboardingResult.reviewAnswers")}
            onPress={() => router.dismissTo("/questions")}
          />
        ) : (
          <Button label={t("common.retry")} onPress={onRetry} />
        )
      }
    >
      <AppText variant="heading" accessibilityRole="alert">
        {t(`errors.${errorCode}`)}
      </AppText>
    </Screen>
  );
}
