import { useTranslation } from "react-i18next";
import { AUTOMATICITY_MAX, AUTOMATICITY_MIN, LIKING_MAX, LIKING_MIN } from "@/engine/constants";
import type { QuestNotes } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ScaleSelector } from "@/ui/components/ScaleSelector";

export interface ReviewNotesCardProps {
  name: string;
  rate: string;
  /** The quest leaves the plan after this review: no ratings are asked. */
  finished: boolean;
  notes: QuestNotes;
  onNote(field: keyof QuestNotes, value: number): void;
}

export function ReviewNotesCard({ name, rate, finished, notes, onNote }: ReviewNotesCardProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <AppText variant="heading">{name}</AppText>
      <AppText variant="bodyStrong">{rate}</AppText>
      {finished ? (
        <AppText tone="muted">{t("review.finishedNote")}</AppText>
      ) : (
        <>
          <AppText>{t("review.automaticity.question")}</AppText>
          <ScaleSelector
            min={AUTOMATICITY_MIN}
            max={AUTOMATICITY_MAX}
            value={notes.automaticity}
            minLabel={t("review.automaticity.min", { value: AUTOMATICITY_MIN })}
            maxLabel={t("review.automaticity.max", { value: AUTOMATICITY_MAX })}
            optionLabel={(value) =>
              t("review.automaticity.optionA11y", { value, max: AUTOMATICITY_MAX, quest: name })
            }
            onSelect={(value) => onNote("automaticity", value)}
          />
          <AppText>{t("review.liking.question")}</AppText>
          <ScaleSelector
            min={LIKING_MIN}
            max={LIKING_MAX}
            value={notes.liking}
            minLabel={t("review.liking.min", { value: LIKING_MIN })}
            maxLabel={t("review.liking.max", { value: LIKING_MAX })}
            optionLabel={(value) => t("review.liking.optionA11y", { value, max: LIKING_MAX, quest: name })}
            onSelect={(value) => onNote("liking", value)}
          />
        </>
      )}
    </Card>
  );
}
