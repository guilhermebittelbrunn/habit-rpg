import { Redirect, router } from "expo-router";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { useRedoQuestionnaire } from "@/features/backup/useRedoQuestionnaire";
import { CycleEndView } from "@/features/milestones/CycleEndView";
import { useCycleEnd } from "@/features/milestones/useCycleEnd";

export default function CycleEndScreen() {
  const today = useCurrentDate();
  const data = useCycleEnd(today);
  const redo = useRedoQuestionnaire();

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program") return <Redirect href="/" />;
  if (data.status === "not_finished") return <Redirect href="/today" />;

  return (
    <CycleEndView
      summary={data.summary}
      starting={redo.isBusy}
      errorCode={redo.errorCode}
      onStart={() => void redo.start()}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/today"))}
    />
  );
}
