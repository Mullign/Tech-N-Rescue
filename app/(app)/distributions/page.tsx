import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { listDistributions } from "@/lib/data/distributions";

export default async function DistributionsPage() {
  const rows = await listDistributions();

  return (
    <div>
      <PageHeader
        title="Distribution log"
        description="History of devices handed off to recipients."
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No distributions yet"
          description="When a device is marked ready and handed off, log it from the device page."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Device
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Recipient
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600 lg:table-cell">
                  Recorded by
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 text-sm text-slate-800">
                    {new Date(d.distributionDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="font-medium text-slate-900">
                      {d.device.brand} {d.device.model}
                    </span>
                    <p className="text-xs text-slate-500">{d.device.deviceType}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-800">
                    <span className="font-medium">{d.recipientName}</span>
                    <p className="text-xs text-slate-500">{d.recipientType}</p>
                    {d.notes ? (
                      <p className="mt-1 text-slate-600">{d.notes}</p>
                    ) : null}
                  </td>
                  <td className="hidden px-4 py-3 text-sm text-slate-600 lg:table-cell">
                    {d.recordedBy.name || d.recordedBy.email}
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
