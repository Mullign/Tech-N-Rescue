import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canAddRepairContent } from "@/lib/rbac";
import { repairNoteSchema } from "@/lib/validations/device";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canAddRepairContent(session.user.role)) {
    return jsonError("Forbidden", 403);
  }
  const { id: deviceId } = await ctx.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = repairNoteSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const device = await prisma.device.findUnique({ where: { id: deviceId } });
  if (!device) return jsonError("Device not found", 404);

  const note = await prisma.repairNote.create({
    data: {
      deviceId,
      userId: session.user.id,
      note: parsed.data.note,
    },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  });

  return jsonOk(note, 201);
}
