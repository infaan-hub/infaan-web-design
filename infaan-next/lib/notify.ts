import { sendEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { fieldDate } from "@/lib/format";

// Sends a reminder email for every paid subscription expiring within the
// next 7 days. Invoked by the daily Vercel cron (/api/cron/expiry-reminders)
// or manually by an admin. Returns a small summary (no personal data beyond
// counts) suitable for logs/cron responses.

export async function runExpiryReminders() {
  const now = new Date();
  const horizon = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const subscriptions = await prisma.subscription.findMany({
    where: {
      paymentStatus: "paid",
      endDate: { gte: now, lte: horizon },
    },
    include: { user: { select: { email: true, username: true } } },
    orderBy: { endDate: "asc" },
  });

  let sent = 0;
  let skipped = 0;
  for (const sub of subscriptions) {
    const email = sub.user?.email || sub.contactEmail;
    if (!email) {
      skipped += 1;
      continue;
    }
    const endDate = fieldDate(sub.endDate) || "";
    const ok = await sendEmail({
      to: email,
      subject: "Your InfaanTech subscription expires soon",
      text:
        `Hello ${sub.user?.username || "there"},\n\n` +
        `Your InfaanTech subscription (#${sub.id}) ` +
        `expires on ${endDate}. Renew before it ends to avoid interruption. ` +
        `If you already renewed, please ignore this message.\n\nInfaanTech`,
    });
    if (ok) sent += 1;
    else skipped += 1;
  }
  return { checked: subscriptions.length, sent, skipped };
}
