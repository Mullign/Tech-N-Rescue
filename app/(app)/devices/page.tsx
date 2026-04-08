import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { DeviceStatusBadge } from "@/components/ui/status-badge";
import { listDevices } from "@/lib/data/devices";
import { auth } from "@/auth";
import { canCreateDevice } from "@/lib/rbac";
import { DeviceStatus } from "@prisma/client";

export default async function DevicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const raw = params.status;
  const status =
    raw && Object.values(DeviceStatus).includes(raw as DeviceStatus)
      ? (raw as DeviceStatus)
      : null;
  const devices = await listDevices(status);

  return (
    <div>
      <PageHeader
        title="Devices"
        description="Track donated hardware from intake through repair and handoff."
        actions={
          session?.user && canCreateDevice(session.user.role) ? (
            <Link
              href="/devices/new"
              className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Add device
            </Link>
          ) : null
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterChip href="/devices" label="All" active={!params.status} />
        <FilterChip
          href="/devices?status=RECEIVED"
          label="Received"
          active={params.status === "RECEIVED"}
        />
        <FilterChip
          href="/devices?status=REPAIRING"
          label="Repairing"
          active={params.status === "REPAIRING"}
        />
        <FilterChip
          href="/devices?status=READY"
          label="Ready"
          active={params.status === "READY"}
        />
        <FilterChip
          href="/devices?status=DISTRIBUTED"
          label="Distributed"
          active={params.status === "DISTRIBUTED"}
        />
      </div>

      {devices.length === 0 ? (
        <EmptyState
          title="No devices match"
          description="Try another filter or add a new intake record."
          action={
            session?.user && canCreateDevice(session.user.role) ? (
              <Link
                href="/devices/new"
                className="inline-flex rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                Add device
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Device
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Status
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 sm:table-cell">
                  Assigned
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 lg:table-cell">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {devices.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <Link
                      href={`/devices/${d.id}`}
                      className="font-medium text-teal-800 hover:underline"
                    >
                      {d.brand} {d.model}
                    </Link>
                    <p className="text-xs text-slate-500">{d.deviceType}</p>
                  </td>
                  <td className="px-4 py-3">
                    <DeviceStatusBadge status={d.status} />
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-slate-700 sm:table-cell">
                    {d.assignedTo
                      ? d.assignedTo.name || d.assignedTo.email
                      : "—"}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-slate-600 lg:table-cell">
                    {new Date(d.updatedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${
        active
          ? "bg-teal-50 text-teal-900 ring-teal-200"
          : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50"
      }`}
    >
      {label}
    </Link>
  );
}
