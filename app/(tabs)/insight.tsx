import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { Screen } from "@/ui/components/Screen";

export default function InsightScreen() {
  const { t } = useTranslation();
  return (
    <Screen title={t("insight.title")}>
      <AppText tone="muted">{t("insight.empty")}</AppText>
    </Screen>
  );
}
