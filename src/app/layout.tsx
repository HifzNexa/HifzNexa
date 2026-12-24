import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";

const siteUrl = "https://hifznexa.github.io/HifzNexa/";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "HifzNexa | Quran Reading, Hifz and Revision",
    template: "%s | HifzNexa",
  },
  description:
    "Read the Holy Quran, listen to recitations, and support your personal Hifz journey with revision tools, bookmarks and progress tracking.",
  applicationName: "HifzNexa",
  keywords: [
    "Quran", "Quran reading", "Quran audio", "Quran recitation",
    "Hifz", "Quran memorization", "Quran revision", "Surah",
    "Qari recitation", "Islamic app",
  ],
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "HifzNexa",
    title: "HifzNexa | Quran Reading, Hifz and Revision",
    description:
      "Read the Holy Quran, listen to recitations, and support your personal Hifz journey.",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "HifzNexa | Quran Reading, Hifz and Revision",
    description:
      "A personal Quran reading, recitation and memorization companion.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  applicationName: "HifzNexa",
  appleWebApp: { capable: true, title: "HifzNexa", statusBarStyle: "default" },
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#064b37",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": siteUrl + "#website",
      url: siteUrl,
      name: "HifzNexa",
      description:
        "A personal Quran reading, recitation and memorization companion.",
      inLanguage: ["en", "ur", "ar"],
    },
    {
      "@type": "SoftwareApplication",
      "@id": siteUrl + "#app",
      name: "HifzNexa",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web, Android",
      isAccessibleForFree: true,
      description:
        "A personal companion for Quran reading, audio recitation, memorization and revision.",
      url: siteUrl,
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <PwaInstallPrompt />
        {children}
      </body>
    </html>
  );
}
