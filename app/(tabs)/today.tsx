import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { Screen } from "@/ui/components/Screen";

export default function TodayScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t("today.title")}>
      <AppText tone="muted">{t("today.empty")}</AppText>
    </Screen>
  );
}
