import AppShell from "@/components/app-shell";
import DashboardOverview from "@/components/dashboard-overview";
import { dashboardPeriod } from "@/lib/dashboard-periods";
import { getDashboardData } from "@/lib/data/dashboard";
import { requireAuth } from "@/lib/require-auth";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string | string[] }>;
}) {
  const { period } = await searchParams;
  const initial = dashboardPeriod(Array.isArray(period) ? period[0] : period);
  const session = await requireAuth(initial === "month" ? "/" : `/?period=${initial}`);
  const entries = await getDashboardData(session.user.id);

  return (
    <AppShell user={session.user}>
      <DashboardOverview entries={entries} serverDate={new Date().toISOString().slice(0, 10)} />
    </AppShell>
  );
}
