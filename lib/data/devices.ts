import { prisma } from "@/lib/prisma";
import type { DeviceStatus } from "@prisma/client";

export async function listDevices(status?: DeviceStatus | null) {
  return prisma.device.findMany({
    where: status ? { status } : undefined,
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });
}

export async function getDeviceById(id: string) {
  return prisma.device.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
      repairNotes: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, email: true } } },
      },
      partsUsed: {
        orderBy: { createdAt: "desc" },
        include: { addedBy: { select: { id: true, name: true, email: true } } },
      },
      distributions: {
        orderBy: { distributionDate: "desc" },
        include: { recordedBy: { select: { id: true, name: true, email: true } } },
      },
    },
  });
}

export async function listDevicesAssignedTo(userId: string) {
  return prisma.device.findMany({
    where: { assignedToId: userId },
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });
}
