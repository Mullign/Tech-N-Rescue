import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canDeleteDevice } from "@/lib/rbac";
import { updateDeviceSchema } from "@/lib/validations/device";
import type { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";

const includeDetail = {
  createdBy: { select: { id: true, name: true, email: true } },
  assignedTo: { select: { id: true, name: true, email: true } },
  repairNotes: {
    orderBy: { createdAt: "desc" as const },
    include: { user: { select: { id: true, name: true, email: true } } },
  },
  partsUsed: {
    orderBy: { createdAt: "desc" as const },
    include: { addedBy: { select: { id: true, name: true, email: true } } },
  },
  distributions: {
    orderBy: { distributionDate: "desc" as const },
    include: { recordedBy: { select: { id: true, name: true, email: true } } },
  },
};

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  const { id } = await ctx.params;

  const device = await prisma.device.findUnique({
    where: { id },
    include: includeDetail,
  });
  if (!device) return jsonError("Not found", 404);

  return jsonOk(device);
}

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  const { id } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = updateDeviceSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const existing = await prisma.device.findUnique({ where: { id } });
  if (!existing) return jsonError("Not found", 404);

  const data = parsed.data;
  const { assignedToId, ...rest } = data;

  const updateData: Record<string, unknown> = Object.fromEntries(
    Object.entries(rest).filter(([, v]) => v !== undefined),
  );
  if (assignedToId !== undefined) {
    if (assignedToId === null) {
      updateData.assignedToId = null;
    } else {
      const assignee = await prisma.user.findUnique({
        where: { id: assignedToId },
      });
      if (!assignee) return jsonError("Assignee not found", 400);
      updateData.assignedToId = assignedToId;
    }
  }

  const device = await prisma.device.update({
    where: { id },
    data: updateData as Prisma.DeviceUpdateInput,
    include: includeDetail,
  });

  return jsonOk(device);
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canDeleteDevice(session.user.role)) {
    return jsonError("Forbidden", 403);
  }
  const { id } = await ctx.params;

  try {
    await prisma.device.delete({ where: { id } });
  } catch {
    return jsonError("Not found", 404);
  }

  return jsonOk({ ok: true });
}
