import type { Metadata, Viewport } from "next";
import "../frontend/styles.css";
import { SITE_URL, SITE_NAME } from "@/lib/site";

const TITLE = "InfaanTech — Software, Systems & IT Solutions";
const DESCRIPTION =
  "InfaanTech subscription platform for software, technology services, systems, digital products, and maintenance.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    images: [{ url: "/favicon.jpg", width: 1024, height: 1024, alt: "InfaanTech logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/favicon.jpg"],
  },
  verification: { google: "google1508cf61bdce0ebd" },
  icons: { icon: "/favicon.jpg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script src="https://accounts.google.com/gsi/client" async defer />
        {children}
      </body>
    </html>
  );
}
