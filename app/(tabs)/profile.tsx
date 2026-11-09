import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Screen } from "@/ui/components/Screen";

export default function ProfileScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t("profile.title")}>
      <AppText tone="muted">{t("profile.empty")}</AppText>
      <Button
        variant="secondary"
        label={t("profile.openSettings")}
        onPress={() => router.push("/settings")}
      />
    </Screen>
  );
}
