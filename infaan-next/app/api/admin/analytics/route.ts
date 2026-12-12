import { NextRequest, NextResponse } from "next/server";
import { route } from "@/lib/route";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fieldDateTime } from "@/lib/format";
import { decimalOut } from "@/lib/decimal";

// Admin-only overview numbers for the dashboard: account counts, paid
// revenue, subscriptions expiring soon, and catalog size.
async function analytics() {
  const now = new Date();
  const in7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const users30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    userTotal,
    adminTotal,
    customerTotal,
    newUsers30d,
    subscriptionTotal,
    paidSubscriptions,
    packageRevenue,
    systemRevenue,
    expiringSoon,
    serviceTotal,
    packageTotal,
    priceTotal,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: "admin" } }),
    prisma.user.count({ where: { role: "customer" } }),
    prisma.user.count({ where: { dateJoined: { gte: users30d } } }),
    prisma.subscription.count(),
    prisma.subscription.count({ where: { paymentStatus: "paid" } }),
    prisma.packageSubscriptionOrder.aggregate({
      where: { paymentStatus: "paid" },
      _sum: { paymentAmount: true },
    }),
    prisma.systemSubscriptionOrder.aggregate({
      where: { paymentStatus: "paid" },
      _sum: { paymentAmount: true },
    }),
    prisma.subscription.findMany({
      where: { paymentStatus: "paid", endDate: { gte: now, lte: in7 } },
      include: { user: { select: { email: true, username: true } } },
      orderBy: { endDate: "asc" },
      take: 10,
    }),
    prisma.service.count(),
    prisma.servicePackage.count(),
    prisma.packagePrice.count(),
  ]);

  const revenue = (packageRevenue._sum.paymentAmount ?? 0) as any;
  const systemSum = (systemRevenue._sum.paymentAmount ?? 0) as any;
  const totalRevenue = Number(revenue || 0) + Number(systemSum || 0);

  return {
    users: {
      total: userTotal,
      admins: adminTotal,
      customers: customerTotal,
      new_last_30d: newUsers30d,
    },
    subscriptions: {
      total: subscriptionTotal,
      paid: paidSubscriptions,
      expiring_soon_count: expiringSoon.length,
      expiring_soon: expiringSoon.map((s) => ({
        id: s.id,
        end_date: s.endDate ? fieldDateTime(s.endDate) : null,
        email: s.user?.email ?? s.contactEmail,
        username: s.user?.username ?? "",
      })),
    },
    revenue: {
      package_orders: decimalOut(revenue || 0),
      system_orders: decimalOut(systemSum || 0),
      total: totalRevenue.toFixed(2),
      currency: "TZS",
    },
    catalog: { services: serviceTotal, packages: packageTotal, prices: priceTotal },
  };
}

export const { GET, POST, PUT, PATCH, DELETE } = route({
  GET: async (req: NextRequest) => {
    await requireAdmin(req);
    return NextResponse.json(await analytics(), { status: 200 });
  },
});
