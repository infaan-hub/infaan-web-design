import { NextRequest, NextResponse } from "next/server";
import { route, pathId } from "@/lib/route";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, permissionDenied } from "@/lib/errors";
import { decimalOut } from "@/lib/decimal";
import { fieldDateTime } from "@/lib/format";

// Printable HTML invoice for one of the caller's subscriptions (admins may
// view any). Browsers print/save-as-PDF from the invoice page.
function esc(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export const { GET, POST, PUT, PATCH, DELETE } = route({
  GET: async (req: NextRequest, ctx) => {
    const user = await requireUser(req);
    const id = await pathId(ctx);
    const sub = await prisma.subscription.findUnique({
      where: { id },
      include: {
        user: true,
        packagePrice: {
          include: { servicePackage: { include: { service: true } } },
        },
      },
    });
    if (!sub) throw notFound();
    if (sub.userId !== user.id && user.role !== "admin") throw permissionDenied();

    const pkg = sub.packagePrice?.servicePackage;
    const amount = decimalOut(String(sub.paymentAmount ?? sub.packagePrice?.amount ?? 0));
    const currency = sub.paymentCurrency || sub.packagePrice?.currency || "TZS";
    const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Invoice #INV-${sub.id} — InfaanTech</title>
<style>
body{font-family:system-ui,Arial,sans-serif;margin:40px;color:#17202a}
h1{color:#0db3a3;margin:0 0 4px}
.meta{color:#5b6670;margin-bottom:24px}
table{border-collapse:collapse;width:100%;max-width:640px}
td,th{border:1px solid #d8dee3;padding:10px 12px;text-align:left}
th{background:#f2f6f7}
.total{font-size:18px;font-weight:700}
.footer{margin-top:32px;color:#5b6670;font-size:13px}
</style></head><body>
<h1>InfaanTech</h1>
<div class="meta">Invoice <strong>#INV-${sub.id}</strong> · Issued ${esc(fieldDateTime(sub.createdAt) || "")}</div>
<table>
<tr><th>Billed to</th><td>${esc(sub.businessName || sub.user?.username || "-")}<br>${esc(sub.contactEmail || sub.user?.email || "")}<br>${esc(sub.contactPhone || "")}</td></tr>
<tr><th>Service</th><td>${esc(pkg?.service?.name || "-")}</td></tr>
<tr><th>Package</th><td>${esc(pkg?.title || "-")} (${esc(sub.packagePrice?.billingPeriod || "-")})</td></tr>
<tr><th>Payment method</th><td>${esc(sub.paymentMethod || "-")}</td></tr>
<tr><th>Status</th><td>${esc(sub.status)} / payment: ${esc(sub.paymentStatus)}</td></tr>
<tr><th>Amount</th><td class="total">${esc(currency)} ${esc(amount)}</td></tr>
</table>
<p class="footer">Thank you for choosing InfaanTech. Questions? admin@infaantech.com</p>
<script>window.addEventListener("load",()=>{if(new URLSearchParams(location.search).has("print"))window.print()})</script>
</body></html>`;
    return new NextResponse(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `inline; filename="invoice-${sub.id}.html"`,
      },
    });
  },
});
