import type { Metadata, Viewport } from "next";
import { Geist, Schibsted_Grotesk } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted" });

const description = "KB helps ecommerce stores grow revenue and keep more profit, on Amazon, eBay, Temu, Walmart, Etsy, Shopify and TikTok Shop. Book a free consultation call.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "KB Ecommerce", template: "%s | KB Ecommerce" },
  description,
  openGraph: { siteName: "KB Ecommerce", type: "website", description },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${schibsted.variable} h-full`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-cream font-sans text-navy antialiased">
        {children}
      </body>
    </html>
  );
}
