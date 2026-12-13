import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { callJson, createUser, createAdmin, tokenFor } from "./helpers";
import { prisma } from "@/lib/prisma";
import { POST as adminRegister } from "@/app/api/auth/admin/register/route";
import { POST as forgotPassword } from "@/app/api/auth/forgot-password/route";
import { POST as resetPassword } from "@/app/api/auth/reset-password/route";
import { POST as login } from "@/app/api/auth/login/route";
import { GET as analytics } from "@/app/api/admin/analytics/route";
import { GET as invoice } from "@/app/api/me/invoices/[id]/route";
import { POST as expiryCron } from "@/app/api/cron/expiry-reminders/route";

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

async function makeSubscription(userId: number) {
  const service = await prisma.service.create({
    data: { name: `Svc ${Date.now()}`, category: "website", shortDescription: "s", details: "d" },
  });
  const pkg = await prisma.servicePackage.create({
    data: { serviceId: service.id, tier: "silver", title: "Silver", description: "d", paymentNotes: "", features: [] },
  });
  const price = await prisma.packagePrice.create({
    data: { packageId: pkg.id, billingPeriod: "monthly", amount: "150.00", currency: "TZS", isDefault: true },
  });
  return prisma.subscription.create({
    data: {
      userId,
      packagePriceId: price.id,
      status: "completed",
      paymentStatus: "paid",
      paymentMethod: "mixx",
      paymentAmount: "150.00",
      businessName: "Biz Co",
      contactEmail: "biz@example.com",
      contactPhone: "0712345678",
    },
  });
}

describe("admin registration lock", () => {
  it("bootstrap: first admin open, then admin-token required", async () => {
    const bootstrap = await callJson(adminRegister, "/api/auth/admin/register/", {
      method: "POST",
      body: { username: "firstadmin", email: "first@example.com", password: "adminpass123" },
    });
    expect(bootstrap.status).toBe(201);

    const anon = await callJson(adminRegister, "/api/auth/admin/register/", {
      method: "POST",
      body: { username: "secondadmin", email: "second@example.com", password: "adminpass123" },
    });
    expect(anon.status).toBe(401);

    const customer = await createUser();
    const forbidden = await callJson(adminRegister, "/api/auth/admin/register/", {
      method: "POST",
      token: await tokenFor(customer.id),
      body: { username: "secondadmin", email: "second@example.com", password: "adminpass123" },
    });
    expect(forbidden.status).toBe(403);

    const adminRow = await prisma.user.findUnique({ where: { username: "firstadmin" } });
    const created = await callJson(adminRegister, "/api/auth/admin/register/", {
      method: "POST",
      token: await tokenFor(adminRow!.id),
      body: { username: "secondadmin", email: "second@example.com", password: "adminpass123" },
    });
    expect(created.status).toBe(201);
    expect(created.body.user.role).toBe("admin");
  });
});

describe("password reset", () => {
  it("forgot always generic; correct code resets password; wrong code rejected", async () => {
    const user = await createUser({ email: "reset@example.com", password: "oldpass123" });

    const known = await callJson(forgotPassword, "/api/auth/forgot-password/", {
      method: "POST",
      body: { email: "reset@example.com" },
    });
    expect(known.status).toBe(200);

    const unknown = await callJson(forgotPassword, "/api/auth/forgot-password/", {
      method: "POST",
      body: { email: "nobody@example.com" },
    });
    expect(unknown.status).toBe(200);
    expect(unknown.body).toEqual(known.body);

    const record = await prisma.passwordResetCode.findFirst({ where: { userId: user.id } });
    expect(record).toBeTruthy();
    await prisma.passwordResetCode.update({
      where: { id: record!.id },
      data: { codeHash: sha256("123456") },
    });

    const wrong = await callJson(resetPassword, "/api/auth/reset-password/", {
      method: "POST",
      body: { email: "reset@example.com", code: "000000", password: "newpass123" },
    });
    expect(wrong.status).toBe(400);
    expect(wrong.body).toEqual({ non_field_errors: ["Invalid or expired reset code."] });

    const ok = await callJson(resetPassword, "/api/auth/reset-password/", {
      method: "POST",
      body: { email: "reset@example.com", code: "123456", password: "newpass123" },
    });
    expect(ok.status).toBe(200);

    const oldLogin = await callJson(login, "/api/auth/login/", {
      method: "POST",
      body: { username: "reset@example.com", password: "oldpass123" },
    });
    expect(oldLogin.status).toBe(400);

    const newLogin = await callJson(login, "/api/auth/login/", {
      method: "POST",
      body: { username: "reset@example.com", password: "newpass123" },
    });
    expect(newLogin.status).toBe(200);
  });
});

describe("invoices + analytics + cron", () => {
  it("invoice: owner/admin 200 HTML, other user 403, anon 401", async () => {
    const owner = await createUser();
    const other = await createUser({ username: "other", email: "other@example.com" });
    const admin = await createAdmin();
    const sub = await makeSubscription(owner.id);
    const url = `/api/me/invoices/${sub.id}/`;

    const anon = await callJson(invoice, url);
    expect(anon.status).toBe(401);

    const forbidden = await callJson(invoice, url, { token: await tokenFor(other.id) });
    expect(forbidden.status).toBe(403);

    const own = await callJson(invoice, url, { token: await tokenFor(owner.id) });
    expect(own.status).toBe(200);
    expect(String(own.body)).toContain("InfaanTech");
    expect(String(own.body)).toContain(`INV-${sub.id}`);

    const asAdmin = await callJson(invoice, url, { token: await tokenFor(admin.id) });
    expect(asAdmin.status).toBe(200);
  });

  it("analytics: admin only, returns overview shape", async () => {
    const customer = await createUser();
    const admin = await createAdmin();

    const anon = await callJson(analytics, "/api/admin/analytics/");
    expect(anon.status).toBe(401);

    const forbidden = await callJson(analytics, "/api/admin/analytics/", {
      token: await tokenFor(customer.id),
    });
    expect(forbidden.status).toBe(403);

    const ok = await callJson(analytics, "/api/admin/analytics/", {
      token: await tokenFor(admin.id),
    });
    expect(ok.status).toBe(200);
    expect(ok.body.users.total).toBeGreaterThanOrEqual(2);
    expect(ok.body.users.admins).toBe(1);
    expect(ok.body.catalog).toHaveProperty("services");
    expect(ok.body.revenue).toHaveProperty("total");
    expect(ok.body.series30).toHaveLength(30);
    expect(ok.body.series30[0]).toMatchObject({ date: expect.any(String), users: expect.any(Number), orders: expect.any(Number) });
    expect(ok.body.totals30).toHaveProperty("orders");
    expect(Array.isArray(ok.body.revenue_by_category)).toBe(true);
    expect(ok.body.subscription_breakdown).toHaveProperty("status");
    expect(Array.isArray(ok.body.recent_users)).toBe(true);
    expect(Array.isArray(ok.body.recent_orders)).toBe(true);
  });

  it("expiry cron: secret bearer runs, anonymous rejected", async () => {
    const prev = process.env.CRON_SECRET;
    process.env.CRON_SECRET = "test-cron-secret";
    try {
      const anon = await callJson(expiryCron, "/api/cron/expiry-reminders/", { method: "POST" });
      expect(anon.status).toBe(401);

      const ok = await callJson(expiryCron, "/api/cron/expiry-reminders/", {
        method: "POST",
        headers: { authorization: "Bearer test-cron-secret" },
      });
      expect(ok.status).toBe(200);
      expect(ok.body).toHaveProperty("checked");
    } finally {
      if (prev === undefined) delete process.env.CRON_SECRET;
      else process.env.CRON_SECRET = prev;
    }
  });
});
