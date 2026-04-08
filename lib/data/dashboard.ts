import { prisma } from "@/lib/prisma";
import { DeviceStatus } from "@prisma/client";

export async function getDashboardStats(userId: string) {
  const [totalDevices, byStatus, assignedToMe, readyForDistribution, recentlyUpdated] =
    await Promise.all([
      prisma.device.count(),
      prisma.device.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.device.count({ where: { assignedToId: userId } }),
      prisma.device.count({ where: { status: DeviceStatus.READY } }),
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

  return {
    totalDevices,
    devicesByStatus,
    assignedToMe,
    readyForDistribution,
    recentlyUpdated,
  };
}
