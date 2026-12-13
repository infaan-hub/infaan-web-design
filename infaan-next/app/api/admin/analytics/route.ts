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

  // ---- 30-day series (zero-filled, UTC days) ----
  const start = new Date(now);
  start.setUTCDate(now.getUTCDate() - 29);
  start.setUTCHours(0, 0, 0, 0);
  const dayKey = (d: Date) => d.toISOString().slice(0, 10);
  const days: Array<{ date: string; users: number; orders: number; revenue: number }> = [];
  for (let i = 29; i >= 0; i--) {
    days.push({ date: dayKey(new Date(now.getTime() - i * 864e5)), users: 0, orders: 0, revenue: 0 });
  }
  const byDate = new Map(days.map((d) => [d.date, d]));

  const catSelect = {
    paymentAmount: true,
    packagePrice: {
      select: {
        servicePackage: { select: { service: { select: { category: true } } } },
      },
    },
  } as const;
  const orderSelect = {
    id: true,
    paymentAmount: true,
    paymentCurrency: true,
    paymentStatus: true,
    createdAt: true,
    user: { select: { email: true, username: true } },
  } as const;

  const [
    users30rows,
    pkgOrders30,
    sysOrders30,
    paidPkgByCat,
    paidSysByCat,
    subByStatus,
    subByPayment,
    recentUsers,
    recentPkgOrders,
    recentSysOrders,
  ] = await Promise.all([
    prisma.user.findMany({ where: { dateJoined: { gte: start } }, select: { dateJoined: true } }),
    prisma.packageSubscriptionOrder.findMany({
      where: { createdAt: { gte: start } },
      select: { createdAt: true, paymentStatus: true, paymentAmount: true },
    }),
    prisma.systemSubscriptionOrder.findMany({
      where: { createdAt: { gte: start } },
      select: { createdAt: true, paymentStatus: true, paymentAmount: true },
    }),
    prisma.packageSubscriptionOrder.findMany({ where: { paymentStatus: "paid" }, select: catSelect }),
    prisma.systemSubscriptionOrder.findMany({ where: { paymentStatus: "paid" }, select: catSelect }),
    prisma.subscription.groupBy({ by: ["status"], _count: true }),
    prisma.subscription.groupBy({ by: ["paymentStatus"], _count: true }),
    prisma.user.findMany({
      orderBy: { dateJoined: "desc" },
      take: 6,
      select: { id: true, username: true, email: true, role: true, isActive: true, dateJoined: true },
    }),
    prisma.packageSubscriptionOrder.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: orderSelect }),
    prisma.systemSubscriptionOrder.findMany({ orderBy: { createdAt: "desc" }, take: 5, select: orderSelect }),
  ]);

  for (const u of users30rows) {
    const d = byDate.get(dayKey(u.dateJoined));
    if (d) d.users += 1;
  }
  let orders30 = 0;
  let revenue30 = 0;
  for (const o of [...pkgOrders30, ...sysOrders30]) {
    orders30 += 1;
    const d = byDate.get(dayKey(o.createdAt));
    if (d) {
      d.orders += 1;
      if (o.paymentStatus === "paid") {
        const amt = Number((o as any).paymentAmount || 0);
        d.revenue += amt;
        revenue30 += amt;
      }
    }
  }

  const catMap = new Map<string, { category: string; revenue: number; orders: number }>();
  for (const o of [...paidPkgByCat, ...paidSysByCat] as any[]) {
    const category = o.packagePrice?.servicePackage?.service?.category || "uncategorized";
    const entry = catMap.get(category) || { category, revenue: 0, orders: 0 };
    entry.revenue += Number(o.paymentAmount || 0);
    entry.orders += 1;
    catMap.set(category, entry);
  }
  const revenueByCategory = [...catMap.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .map((e) => ({ category: e.category, revenue: e.revenue.toFixed(2), orders: e.orders }));

  const countOf = (r: any) => r?._count?._all ?? r?._count?.id ?? 0;
  const subscriptionBreakdown = {
    status: Object.fromEntries(subByStatus.map((r) => [r.status, countOf(r)])),
    payment_status: Object.fromEntries(subByPayment.map((r) => [r.paymentStatus, countOf(r)])),
  };

  const recentOrders = [
    ...recentPkgOrders.map((o) => ({ ...o, kind: "package" })),
    ...recentSysOrders.map((o) => ({ ...o, kind: "system" })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 8)
    .map((o) => ({
      id: o.id,
      kind: o.kind,
      amount: decimalOut(String((o as any).paymentAmount ?? 0)),
      currency: (o as any).paymentCurrency || "TZS",
      status: o.paymentStatus,
      created_at: o.createdAt ? fieldDateTime(o.createdAt) : null,
      email: (o as any).user?.email ?? "",
      username: (o as any).user?.username ?? "",
    }));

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
    series30: days.map((d) => ({ ...d, revenue: d.revenue.toFixed(2) })),
    totals30: { orders: orders30, revenue: revenue30.toFixed(2) },
    revenue_by_category: revenueByCategory,
    subscription_breakdown: subscriptionBreakdown,
    recent_users: recentUsers.map((u) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      is_active: u.isActive,
      date_joined: u.dateJoined ? fieldDateTime(u.dateJoined) : null,
    })),
    recent_orders: recentOrders,
  };
}

export const { GET, POST, PUT, PATCH, DELETE } = route({
  GET: async (req: NextRequest) => {
    await requireAdmin(req);
    return NextResponse.json(await analytics(), { status: 200 });
  },
});
