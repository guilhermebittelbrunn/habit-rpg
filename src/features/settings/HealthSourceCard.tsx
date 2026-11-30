import { useTranslation } from "react-i18next";
import { isMeasuredHealthSource } from "@/engine/health";
import type { HealthSource } from "@/health";
import { ListGroup, ListRow } from "@/ui/components/ListGroup";

export interface HealthSourceCardProps {
  source: HealthSource;
}

export function HealthSourceCard({ source }: HealthSourceCardProps) {
  const { t } = useTranslation();
  const measured = isMeasuredHealthSource(source);
  const value = measured ? t("settings.health.source.appleHealth") : t("settings.health.source.none");

  return (
    <ListGroup
      label={t("settings.health.label")}
      footer={measured ? undefined : t("settings.health.notConnectedHint")}
    >
      <ListRow
        label={t("settings.health.sourceLabel")}
        detail={value}
        accessibilityLabel={t("settings.health.sourceA11y", { source: value })}
      />
    </ListGroup>
  );
}
