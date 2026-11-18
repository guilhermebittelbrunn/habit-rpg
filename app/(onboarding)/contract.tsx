import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { chapterCoverOrNull } from "@/features/illustrations/chapterArt";
import { useChapterText } from "@/features/illustrations/useChapterText";
import { CONTRACT_FROM_NEXT_CYCLE } from "@/features/milestones/useStartNextCycle";
import { routeAfterContract } from "@/features/onboarding/afterOnboarding";
import { CommitmentPledgeCard } from "@/features/onboarding/CommitmentPledgeCard";
import { ContractOptions } from "@/features/onboarding/ContractOptions";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { useContract } from "@/features/onboarding/useContract";
import { getNotificationScheduler } from "@/features/reminders/scheduler";
import { AppText } from "@/ui/components/AppText";
import { ChapterCover } from "@/ui/components/ChapterCover";
import { HoldButton } from "@/ui/components/HoldButton";
import { Screen } from "@/ui/components/Screen";
import { CHAPTER_COVER_HEIGHT, SIGN_HOLD_MS, space } from "@/ui/tokens";

const MS_PER_SECOND = 1000;

export default function ContractScreen() {
  const { t } = useTranslation();
  const contract = useContract();
  const chapterText = useChapterText();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const epilogue = from === CONTRACT_FROM_NEXT_CYCLE ? chapterCoverOrNull("epilogue") : null;

  if (contract.status === "loading") return <BootLoading />;
  if (contract.status === "error")
    return <BootError errorCode={contract.errorCode} onRetry={contract.retry} />;
  if (contract.status === "signed") return <Redirect href="/today" />;

  async function handleSign() {
    if (contract.status !== "ready") return;
    if (await contract.sign()) {
      const next = await routeAfterContract(getNotificationScheduler());
      if (router.canDismiss()) router.dismissAll();
      router.replace(next);
    }
  }

  const footer = (
    <>
      {contract.saveErrorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${contract.saveErrorCode}`)}
        </AppText>
      ) : null}
      {contract.selected === null ? (
        <AppText variant="small" tone="muted" style={styles.note}>
          {t("contract.pickFirst")}
        </AppText>
      ) : null}
      <HoldButton
        label={t("contract.sign")}
        accessibilityHint={t("contract.signHint", { count: SIGN_HOLD_MS / MS_PER_SECOND })}
        holdMs={SIGN_HOLD_MS}
        disabled={contract.selected === null}
        loading={contract.isSaving}
        onComplete={() => void handleSign()}
      />
    </>
  );

  return (
    <Screen scroll accessory={<LanguageToggle />} footer={footer}>
      {epilogue ? (
        <View style={styles.epilogue}>
          <ChapterCover
            source={epilogue.source}
            focus={epilogue.focus}
            aspectRatio={epilogue.aspectRatio}
            maxHeight={CHAPTER_COVER_HEIGHT}
          />
          <AppText variant="label" tone="accent" style={styles.eyebrow}>
            {chapterText.title("epilogue")}
          </AppText>
          <AppText tone="muted">{chapterText.line("epilogue")}</AppText>
        </View>
      ) : null}
      <View style={styles.heading}>
        <AppText variant="label" tone="accent" style={styles.eyebrow}>
          {t("contract.eyebrow")}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {t("contract.title")}
        </AppText>
        <AppText tone="muted">{t("contract.intro")}</AppText>
      </View>
      <CommitmentPledgeCard endDate={contract.endDate} />
      <ContractOptions
        options={contract.options}
        selected={contract.selected}
        disabled={contract.isSaving}
        onSelect={contract.select}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  epilogue: { gap: space[2] },
  heading: { gap: space[2] },
  eyebrow: { textTransform: "uppercase" },
  note: { textAlign: "center" },
});
