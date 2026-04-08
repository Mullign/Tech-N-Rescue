import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canAssignRepairs } from "@/lib/rbac";
import { assignSchema } from "@/lib/validations/device";

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canAssignRepairs(session.user.role)) {
    return jsonError("Forbidden", 403);
  }
  const { id } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = assignSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const device = await prisma.device.findUnique({ where: { id } });
  if (!device) return jsonError("Device not found", 404);

  const { assignedToId } = parsed.data;
  if (assignedToId === null) {
    const updated = await prisma.device.update({
      where: { id },
      data: { assignedToId: null },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    });
    return jsonOk(updated);
  }

  const user = await prisma.user.findUnique({ where: { id: assignedToId } });
  if (!user) return jsonError("User not found", 400);

  const updated = await prisma.device.update({
    where: { id },
    data: { assignedToId },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return jsonOk(updated);
}
