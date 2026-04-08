import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canAccessAdmin } from "@/lib/rbac";
import { updateUserRoleSchema } from "@/lib/validations/device";

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canAccessAdmin(session.user.role)) return jsonError("Forbidden", 403);

  const { id } = await ctx.params;
  if (id === session.user.id) {
    return jsonError("You cannot change your own role here", 400);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = updateUserRoleSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Validation failed", 400);
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role: parsed.data.role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return jsonOk(user);
  } catch {
    return jsonError("User not found", 404);
  }
}
