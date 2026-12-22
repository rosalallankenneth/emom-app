import AppShell from "@/components/app-shell";
import TrainingInsights from "@/components/training-insights";
import { getTrainingEntries } from "@/lib/data/training";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Training Insights" };

export default async function TrainingInsightsPage() {
  const session = await requireAuth("/insights");
  const entries = await getTrainingEntries(session.user.id);

  return (
    <AppShell user={session.user}>
      <TrainingInsights entries={entries} serverDate={new Date().toISOString().slice(0, 10)} />
    </AppShell>
  );
}
