import { notFound } from "next/navigation";
import { DeviceForm } from "@/components/devices/device-form";
import { PageHeader } from "@/components/ui/page-header";
import { getDeviceById } from "@/lib/data/devices";

export default async function EditDevicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const device = await getDeviceById(id);
  if (!device) notFound();

  return (
    <div>
      <PageHeader
        title="Edit device"
        description="Update intake information or workflow status."
      />
      <DeviceForm mode="edit" device={device} />
    </div>
  );
}
