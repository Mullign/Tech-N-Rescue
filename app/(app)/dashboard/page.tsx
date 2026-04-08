import Link from "next/link";
import { auth } from "@/auth";
import { PageHeader } from "@/components/ui/page-header";
import { DeviceStatusBadge } from "@/components/ui/status-badge";
import { getDashboardStats } from "@/lib/data/dashboard";
import { DEVICE_STATUS_LABELS } from "@/lib/constants";
import type { DeviceStatus } from "@prisma/client";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const stats = await getDashboardStats(session.user.id);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of devices moving through intake, repair, and distribution."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total devices" value={stats.totalDevices} />
        <StatCard label="Assigned to you" value={stats.assignedToMe} />
        <StatCard
          label="Ready for distribution"
          value={stats.readyForDistribution}
        />
        <StatCard
          label="Statuses tracked"
          value={Object.keys(DEVICE_STATUS_LABELS).length}
          hint="Full pipeline"
        />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Devices by status
          </h2>
          <ul className="mt-4 space-y-2">
            {(Object.keys(DEVICE_STATUS_LABELS) as DeviceStatus[]).map(
              (s) => (
                <li
                  key={s}
                  className="flex items-center justify-between text-sm"
                >
                  <DeviceStatusBadge status={s} />
                  <span className="font-medium tabular-nums text-slate-900">
                    {stats.devicesByStatus[s]}
                  </span>
                </li>
              ),
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Recently updated
          </h2>
          {stats.recentlyUpdated.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600">No devices yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {stats.recentlyUpdated.map((d) => (
                <li key={d.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link
                      href={`/devices/${d.id}`}
                      className="font-medium text-teal-800 hover:underline"
                    >
                      {d.brand} {d.model}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {d.deviceType} · updated{" "}
                      {new Date(d.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <DeviceStatusBadge status={d.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-900">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}
