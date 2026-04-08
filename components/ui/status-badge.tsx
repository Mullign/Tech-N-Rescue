import type { DeviceStatus } from "@prisma/client";
import { DEVICE_STATUS_LABELS } from "@/lib/constants";

const styles: Record<DeviceStatus, string> = {
  RECEIVED: "bg-slate-100 text-slate-800 ring-slate-500/20",
  DIAGNOSING: "bg-amber-100 text-amber-900 ring-amber-500/20",
  REPAIRING: "bg-sky-100 text-sky-900 ring-sky-500/20",
  WAITING_ON_PARTS: "bg-orange-100 text-orange-900 ring-orange-500/20",
  READY: "bg-emerald-100 text-emerald-900 ring-emerald-500/20",
  DISTRIBUTED: "bg-violet-100 text-violet-900 ring-violet-500/20",
  RECYCLED: "bg-zinc-200 text-zinc-800 ring-zinc-500/20",
};

export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}
    >
      {DEVICE_STATUS_LABELS[status]}
    </span>
  );
}
