import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { SITE } from "@/lib/site";
import { themeScript } from "@/lib/theme-script";

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}${SITE.base}/`),
  title: { default: "FlowSync | Every project on one map", template: "%s | FlowSync" },
  description: SITE.description,
  applicationName: "FlowSync",
  openGraph: { type: "website", siteName: "FlowSync", title: "FlowSync | Every project on one map", description: SITE.description, images: [{ url: "/og.png", width: 1200, height: 630, alt: "FlowSync project lines with stops" }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: `${SITE.base}/icon.svg` },
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3f5f9" }, { media: "(prefers-color-scheme: dark)", color: "#0d1424" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
