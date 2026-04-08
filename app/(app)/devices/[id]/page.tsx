import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import {
  DeviceDetailActions,
  PartsList,
} from "@/components/devices/device-detail-actions";
import { PageHeader } from "@/components/ui/page-header";
import { DeviceStatusBadge } from "@/components/ui/status-badge";
import { getDeviceById } from "@/lib/data/devices";
import { DEVICE_STATUS_LABELS } from "@/lib/constants";

export default async function DeviceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const device = await getDeviceById(id);
  if (!device) notFound();

  return (
    <div>
      <PageHeader
        title={`${device.brand} ${device.model}`}
        description={`${device.deviceType} · ${DEVICE_STATUS_LABELS[device.status]}`}
        actions={
          <DeviceStatusBadge status={device.status} />
        }
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Serial</dt>
                <dd className="font-medium text-slate-900">
                  {device.serialNumber || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Condition</dt>
                <dd className="font-medium text-slate-900">{device.condition}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Donor</dt>
                <dd className="font-medium text-slate-900">
                  {device.donorName || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Donor contact</dt>
                <dd className="font-medium text-slate-900">
                  {device.donorContact || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Intake</dt>
                <dd className="font-medium text-slate-900">
                  {new Date(device.intakeDate).toLocaleDateString()}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Recorded by</dt>
                <dd className="font-medium text-slate-900">
                  {device.createdBy.name || device.createdBy.email}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Assigned to</dt>
                <dd className="font-medium text-slate-900">
                  {device.assignedTo
                    ? device.assignedTo.name || device.assignedTo.email
                    : "Unassigned"}
                </dd>
              </div>
            </dl>
            {device.intakeNotes ? (
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  Intake notes
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
                  {device.intakeNotes}
                </p>
              </div>
            ) : null}
          </section>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Repair notes</h2>
            {device.repairNotes.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">No notes yet.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {device.repairNotes.map((n) => (
                  <li key={n.id} className="border-l-2 border-teal-200 pl-4">
                    <p className="text-sm text-slate-900">{n.note}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {n.user.name || n.user.email} ·{" "}
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <PartsList parts={device.partsUsed} />

          {session?.user ? (
            <DeviceDetailActions
              deviceId={device.id}
              role={session.user.role}
              status={device.status}
            />
          ) : null}

          {device.distributions.length > 0 ? (
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                Distributions
              </h2>
              <ul className="mt-4 space-y-3 text-sm">
                {device.distributions.map((d) => (
                  <li key={d.id} className="rounded-lg bg-slate-50 px-4 py-3">
                    <p className="font-medium text-slate-900">
                      {d.recipientName}{" "}
                      <span className="text-slate-500">({d.recipientType})</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      {new Date(d.distributionDate).toLocaleDateString()} ·{" "}
                      {d.recordedBy.name || d.recordedBy.email}
                    </p>
                    {d.notes ? (
                      <p className="mt-2 text-slate-700">{d.notes}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-slate-500">
        <Link href="/devices" className="text-teal-800 hover:underline">
          ← Back to devices
        </Link>
      </p>
    </div>
  );
}
