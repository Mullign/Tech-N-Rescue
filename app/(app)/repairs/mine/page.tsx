import Link from "next/link";
import { auth } from "@/auth";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { DeviceStatusBadge } from "@/components/ui/status-badge";
import { listDevicesAssignedTo } from "@/lib/data/devices";

export default async function MyRepairsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const devices = await listDevicesAssignedTo(session.user.id);

  return (
    <div>
      <PageHeader
        title="My repairs"
        description="Devices currently assigned to you."
      />

      {devices.length === 0 ? (
        <EmptyState
          title="Nothing assigned"
          description="When a coordinator assigns a device to you, it will appear here."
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
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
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
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {new Date(d.updatedAt).toLocaleString()}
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
