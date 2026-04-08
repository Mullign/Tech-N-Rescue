import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canLogDistribution } from "@/lib/rbac";
import { distributionSchema } from "@/lib/validations/device";
import { DeviceStatus } from "@prisma/client";

export async function GET() {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);

  const rows = await prisma.distribution.findMany({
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

  return jsonOk(rows);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canLogDistribution(session.user.role)) {
    return jsonError("Forbidden", 403);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = distributionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const { deviceId, recipientType, recipientName, distributionDate, notes } =
    parsed.data;

  const device = await prisma.device.findUnique({ where: { id: deviceId } });
  if (!device) return jsonError("Device not found", 404);

  const result = await prisma.$transaction(async (tx) => {
    const distribution = await tx.distribution.create({
      data: {
        deviceId,
        recipientType,
        recipientName,
        distributionDate,
        notes: notes ?? null,
        recordedById: session.user.id,
      },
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

    await tx.device.update({
      where: { id: deviceId },
      data: { status: DeviceStatus.DISTRIBUTED },
    });

    return distribution;
  });

  return jsonOk(result, 201);
}
