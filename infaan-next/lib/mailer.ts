// Minimal transactional mailer.
// - With RESEND_API_KEY set: sends via Resend (https://resend.com).
// - Without it: logs the message (local dev) and reports not-sent, so flows
//   like password reset still work end-to-end in development via server logs.

export type MailMessage = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

export async function sendEmail(message: MailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "InfaanTech <admin@infaantech.com>";
  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, ...message }),
      });
      if (res.ok) return true;
      console.error("[mail] Resend failed:", res.status, await res.text());
      return false;
    } catch (err) {
      console.error("[mail] Resend request failed:", err);
      return false;
    }
  }
  console.log(
    `[mail:dev] to=${message.to} subject="${message.subject}"\n${message.text || message.html || ""}`
  );
  return false;
}
