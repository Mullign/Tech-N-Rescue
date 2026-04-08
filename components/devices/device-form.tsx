"use client";

import type { DeviceStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DEVICE_STATUS_LABELS } from "@/lib/constants";

const statuses = Object.keys(DEVICE_STATUS_LABELS) as DeviceStatus[];

type Mode = "create" | "edit";

type DeviceFormValues = {
  id: string;
  deviceType: string;
  brand: string;
  model: string;
  serialNumber: string | null;
  condition: string;
  donorName: string | null;
  donorContact: string | null;
  intakeNotes: string | null;
  status: DeviceStatus;
  intakeDate: Date;
};

export function DeviceForm({
  mode,
  device,
}: {
  mode: Mode;
  device?: DeviceFormValues;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      deviceType: String(fd.get("deviceType") ?? "").trim(),
      brand: String(fd.get("brand") ?? "").trim(),
      model: String(fd.get("model") ?? "").trim(),
      serialNumber: String(fd.get("serialNumber") ?? "").trim() || null,
      condition: String(fd.get("condition") ?? "").trim(),
      donorName: String(fd.get("donorName") ?? "").trim() || null,
      donorContact: String(fd.get("donorContact") ?? "").trim() || null,
      intakeNotes: String(fd.get("intakeNotes") ?? "").trim() || null,
      status: String(fd.get("status") ?? "RECEIVED") as DeviceStatus,
      intakeDate: String(fd.get("intakeDate") ?? "")
        ? new Date(String(fd.get("intakeDate"))).toISOString()
        : undefined,
    };

    if (
      !payload.deviceType ||
      !payload.brand ||
      !payload.model ||
      !payload.condition
    ) {
      toast.error("Please fill required fields.");
      return;
    }

    setPending(true);
    try {
      const url =
        mode === "create" ? "/api/devices" : `/api/devices/${device!.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong");
        return;
      }
      toast.success(mode === "create" ? "Device created" : "Device updated");
      router.push(`/devices/${data.id}`);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  const intakeDateValue = device?.intakeDate
    ? new Date(device.intakeDate).toISOString().slice(0, 10)
    : "";

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-2xl space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Device type *
          <input
            name="deviceType"
            required
            defaultValue={device?.deviceType}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Brand *
          <input
            name="brand"
            required
            defaultValue={device?.brand}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Model *
          <input
            name="model"
            required
            defaultValue={device?.model}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Serial number
          <input
            name="serialNumber"
            defaultValue={device?.serialNumber ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Condition *
          <input
            name="condition"
            required
            defaultValue={device?.condition}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Donor name
          <input
            name="donorName"
            defaultValue={device?.donorName ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Donor contact
          <input
            name="donorContact"
            defaultValue={device?.donorContact ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Intake date
          <input
            type="date"
            name="intakeDate"
            defaultValue={intakeDateValue}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Status
          <select
            name="status"
            defaultValue={device?.status ?? "RECEIVED"}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {DEVICE_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">
          Intake notes
          <textarea
            name="intakeNotes"
            rows={4}
            defaultValue={device?.intakeNotes ?? ""}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </label>
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
        >
          {pending ? "Saving…" : mode === "create" ? "Create device" : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
