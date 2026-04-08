import { prisma } from "@/lib/prisma";

export async function listDistributions() {
  return prisma.distribution.findMany({
    orderBy: { distributionDate: "desc" },
    include: {
      device: {
        select: {
          id: true,
          deviceType: true,
          brand: true,
          model: true,
          status: true,
        },
      },
      recordedBy: { select: { id: true, name: true, email: true } },
    },
  });
}
