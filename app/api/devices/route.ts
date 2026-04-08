import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canCreateDevice } from "@/lib/rbac";
import { createDeviceSchema } from "@/lib/validations/device";
import { DeviceStatus } from "@prisma/client";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);

  const status = req.nextUrl.searchParams.get("status") as DeviceStatus | null;
  const where = status && Object.values(DeviceStatus).includes(status)
    ? { status }
    : {};

  const devices = await prisma.device.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return jsonOk(devices);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canCreateDevice(session.user.role)) {
    return jsonError("Forbidden", 403);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = createDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const data = parsed.data;
  const device = await prisma.device.create({
    data: {
      deviceType: data.deviceType,
      brand: data.brand,
      model: data.model,
      serialNumber: data.serialNumber ?? null,
      condition: data.condition,
      donorName: data.donorName ?? null,
      donorContact: data.donorContact ?? null,
      intakeNotes: data.intakeNotes ?? null,
      status: data.status ?? DeviceStatus.RECEIVED,
      intakeDate: data.intakeDate ?? new Date(),
      createdById: session.user.id,
    },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return jsonOk(device, 201);
}
