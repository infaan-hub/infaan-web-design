// Canonical public site URL. Set NEXT_PUBLIC_SITE_URL in Vercel once the
// InfaanTech domain is attached; falls back to the current deployment.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://infaanwebdesign.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "InfaanTech";
