import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { DeviceStatus } from "@prisma/client";

export async function GET() {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);

  const userId = session.user.id;

  const [
    totalDevices,
    byStatus,
    assignedToMe,
    readyForDistribution,
    recentlyUpdated,
  ] = await Promise.all([
    prisma.device.count(),
    prisma.device.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.device.count({
      where: { assignedToId: userId },
    }),
    prisma.device.count({
      where: { status: DeviceStatus.READY },
    }),
    prisma.device.findMany({
      take: 8,
      orderBy: { updatedAt: "desc" },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
  ]);

  const devicesByStatus = Object.fromEntries(
    Object.values(DeviceStatus).map((s) => [s, 0]),
  ) as Record<DeviceStatus, number>;
  for (const row of byStatus) {
    devicesByStatus[row.status] = row._count.status;
  }

  return jsonOk({
    totalDevices,
    devicesByStatus,
    assignedToMe,
    readyForDistribution,
    recentlyUpdated,
  });
}
