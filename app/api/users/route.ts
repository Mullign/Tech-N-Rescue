import { auth } from "@/auth";
import { jsonError, jsonOk } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";
import { canAssignRepairs } from "@/lib/rbac";

/** List users for assignment pickers (volunteer/admin). */
export async function GET() {
  const session = await auth();
  if (!session?.user) return jsonError("Unauthorized", 401);
  if (!canAssignRepairs(session.user.role)) {
    return jsonError("Forbidden", 403);
  }

  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true },
    orderBy: { email: "asc" },
  });

  return jsonOk(users);
}
