import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canAddRepairContent } from "@/lib/rbac";
import { decimalToNumber } from "@/lib/serialize";
import { partSchema } from "@/lib/validations/device";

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

  const parsed = partSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  const device = await prisma.device.findUnique({ where: { id: deviceId } });
  if (!device) return jsonError("Device not found", 404);

  const row = await prisma.partsUsed.create({
    data: {
      deviceId,
      partName: parsed.data.partName,
      quantity: parsed.data.quantity,
      cost: parsed.data.cost,
      addedById: session.user.id,
    },
    include: {
      addedBy: { select: { id: true, name: true, email: true } },
    },
  });

  return jsonOk(
    {
      ...row,
      cost: decimalToNumber(row.cost),
    },
    201,
  );
}
