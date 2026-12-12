import { NextRequest, NextResponse } from "next/server";
import { route } from "@/lib/route";
import { readBody } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { registerAdminUser } from "@/lib/serializers/users";
import { guardRateLimit } from "@/lib/rate-limit";

// Creating an admin via this endpoint is only open during initial setup
// (zero admins in the database). Once an admin exists, the caller must be
// an authenticated admin — otherwise anyone could mint an admin account.
export const { GET, POST, PUT, PATCH, DELETE } = route({
  POST: async (req: NextRequest) => {
    const limited = guardRateLimit(req, "admin-register", 10, 15 * 60 * 1000);
    if (limited) return limited;
    const adminCount = await prisma.user.count({ where: { role: "admin" } });
    if (adminCount > 0) {
      await requireAdmin(req);
    }
    const body = await readBody(req);
    const data = await registerAdminUser(body, "admin");
    return NextResponse.json(data, { status: 201 });
  },
});
