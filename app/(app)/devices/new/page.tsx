import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DeviceForm } from "@/components/devices/device-form";
import { PageHeader } from "@/components/ui/page-header";
import { canCreateDevice } from "@/lib/rbac";

export default async function NewDevicePage() {
  const session = await auth();
  if (!session?.user || !canCreateDevice(session.user.role)) {
    redirect("/devices");
  }

  return (
    <div>
      <PageHeader
        title="Add device"
        description="Record a new donation at intake. You can add repair details later."
      />
      <DeviceForm mode="create" />
    </div>
  );
}
