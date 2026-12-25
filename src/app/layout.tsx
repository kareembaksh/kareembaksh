import type { Metadata, Viewport } from "next";
import { Albert_Sans, Geist, Newsreader } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const albert = Albert_Sans({ subsets: ["latin"], variable: "--font-albert" });
const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--font-newsreader" });

const description = "KB runs ecommerce stores and brands on Amazon, eBay, Temu, Walmart, Etsy, Shopify and TikTok Shop. Book a free consultation call.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "KB Ecommerce", template: "%s | KB Ecommerce" },
  description,
  openGraph: { siteName: "KB Ecommerce", type: "website", description },
};

export const viewport: Viewport = { themeColor: "#fcfbf8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${albert.variable} ${newsreader.variable} h-full`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-cream font-sans text-navy antialiased">
        {children}
      </body>
    </html>
  );
}
