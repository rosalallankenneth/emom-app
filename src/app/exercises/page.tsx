import AppShell from "@/components/app-shell";
import MuscleGroups from "@/components/muscle-groups";
import { getTrainingEntries } from "@/lib/data/training";
import { requireAuth } from "@/lib/require-auth";

export const metadata = { title: "Muscle Groups" };

export default async function MuscleGroupsPage() {
  const session = await requireAuth("/exercises");
  const entries = await getTrainingEntries(session.user.id);

  return (
    <AppShell user={session.user}>
      <MuscleGroups entries={entries} serverDate={new Date().toISOString().slice(0, 10)} />
    </AppShell>
  );
}
