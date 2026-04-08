"use client";

import type { DeviceStatus, Role } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { canAddRepairContent, canAssignRepairs, canDeleteDevice, canLogDistribution } from "@/lib/rbac";
import { DEVICE_STATUS_LABELS } from "@/lib/constants";
import { decimalToNumber } from "@/lib/serialize";

type UserOption = { id: string; name: string | null; email: string; role: string };

export function DeviceDetailActions({
  deviceId,
  role,
  status,
}: {
  deviceId: string;
  role: Role;
  status: DeviceStatus;
}) {
  const router = useRouter();
  const [users, setUsers] = useState<UserOption[]>([]);
  const [assignee, setAssignee] = useState<string>("");
  const [note, setNote] = useState("");
  const [partName, setPartName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [cost, setCost] = useState("0");
  const [recipientType, setRecipientType] = useState("Individual");
  const [recipientName, setRecipientName] = useState("");
  const [distDate, setDistDate] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [distNotes, setDistNotes] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!canAssignRepairs(role)) return;
    setLoadingUsers(true);
    fetch("/api/users")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setUsers(data);
      })
      .finally(() => setLoadingUsers(false));
  }, [role]);

  async function assign() {
    setPending("assign");
    try {
      const res = await fetch(`/api/devices/${deviceId}/assign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignedToId: assignee === "" ? null : assignee,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not assign");
        return;
      }
      toast.success("Assignment updated");
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!note.trim()) {
      toast.error("Enter a note");
      return;
    }
    setPending("note");
    try {
      const res = await fetch(`/api/devices/${deviceId}/repair-notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not add note");
        return;
      }
      toast.success("Repair note added");
      setNote("");
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  async function addPart(e: React.FormEvent) {
    e.preventDefault();
    setPending("part");
    try {
      const res = await fetch(`/api/devices/${deviceId}/parts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partName: partName.trim(),
          quantity: Number(quantity),
          cost: Number(cost),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not add part");
        return;
      }
      toast.success("Part recorded");
      setPartName("");
      setQuantity("1");
      setCost("0");
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  async function distribute(e: React.FormEvent) {
    e.preventDefault();
    if (status !== "READY") {
      toast.error("Mark the device Ready before distribution.");
      return;
    }
    if (!recipientName.trim()) {
      toast.error("Recipient name is required");
      return;
    }
    setPending("dist");
    try {
      const res = await fetch("/api/distributions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId,
          recipientType: recipientType.trim(),
          recipientName: recipientName.trim(),
          distributionDate: new Date(distDate).toISOString(),
          notes: distNotes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not log distribution");
        return;
      }
      toast.success("Distribution logged");
      setRecipientName("");
      setDistNotes("");
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  async function removeDevice() {
    if (!confirm("Delete this device permanently?")) return;
    setPending("delete");
    try {
      const res = await fetch(`/api/devices/${deviceId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Could not delete");
        return;
      }
      toast.success("Device deleted");
      router.push("/devices");
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-8">
      {canAssignRepairs(role) ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Assignment</h2>
          <p className="mt-1 text-sm text-slate-600">
            Link this device to a volunteer working on it.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block flex-1 text-sm font-medium text-slate-700">
              Assign to
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                disabled={loadingUsers}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name || u.email} ({u.role})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={assign}
              disabled={pending === "assign"}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {pending === "assign" ? "Saving…" : "Save assignment"}
            </button>
          </div>
        </section>
      ) : null}

      {canAddRepairContent(role) ? (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Repair note</h2>
            <form onSubmit={addNote} className="mt-4 space-y-3">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="What did you find or fix?"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900"
              />
              <button
                type="submit"
                disabled={pending === "note"}
                className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {pending === "note" ? "Adding…" : "Add note"}
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Parts used</h2>
            <form onSubmit={addPart} className="mt-4 grid gap-3 sm:grid-cols-4">
              <label className="sm:col-span-2 block text-sm font-medium text-slate-700">
                Part name
                <input
                  value={partName}
                  onChange={(e) => setPartName(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Qty
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  required
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Cost (USD)
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                  required
                />
              </label>
              <div className="sm:col-span-4">
                <button
                  type="submit"
                  disabled={pending === "part"}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  {pending === "part" ? "Saving…" : "Add part"}
                </button>
              </div>
            </form>
          </section>
        </>
      ) : null}

      {canLogDistribution(role) ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            Log distribution
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Current status:{" "}
            <span className="font-medium">{DEVICE_STATUS_LABELS[status]}</span>.
            Device must be{" "}
            <span className="font-medium">{DEVICE_STATUS_LABELS.READY}</span>{" "}
            before logging handoff.
          </p>
          <form onSubmit={distribute} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Recipient type
              <input
                value={recipientType}
                onChange={(e) => setRecipientType(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Recipient name
              <input
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Date
              <input
                type="date"
                value={distDate}
                onChange={(e) => setDistDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
              Notes
              <textarea
                value={distNotes}
                onChange={(e) => setDistNotes(e.target.value)}
                rows={2}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              />
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={pending === "dist"}
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {pending === "dist" ? "Saving…" : "Record distribution"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-6">
        <Link
          href={`/devices/${deviceId}/edit`}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          Edit device
        </Link>
        {canDeleteDevice(role) ? (
          <button
            type="button"
            onClick={removeDevice}
            disabled={pending === "delete"}
            className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-100 disabled:opacity-60"
          >
            {pending === "delete" ? "Deleting…" : "Delete device"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function PartsList({
  parts,
}: {
  parts: Array<{
    id: string;
    partName: string;
    quantity: number;
    cost: unknown;
    createdAt: Date;
    addedBy: { name: string | null; email: string };
  }>;
}) {
  if (parts.length === 0) return null;
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Parts on record</h2>
      <ul className="mt-4 divide-y divide-slate-100">
        {parts.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"
          >
            <span className="font-medium text-slate-900">{p.partName}</span>
            <span className="text-slate-600">
              ×{p.quantity} · ${decimalToNumber(p.cost).toFixed(2)}
            </span>
            <span className="w-full text-xs text-slate-500">
              {p.addedBy.name || p.addedBy.email} ·{" "}
              {new Date(p.createdAt).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
