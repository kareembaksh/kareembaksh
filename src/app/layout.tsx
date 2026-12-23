import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const description = "Ecommerce consulting for sellers on Amazon, eBay, Temu, Walmart, Etsy, Shopify and TikTok Shop. Book a 30-minute consultation.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "KB Consulting", template: "%s | KB" },
  description,
  openGraph: { siteName: "KB Consulting", type: "website", description },
};

export const viewport: Viewport = { themeColor: "#102a43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} h-full`}>
      <body suppressHydrationWarning className="flex min-h-full flex-col bg-white font-sans text-navy antialiased">
        {children}
      </body>
    </html>
  );
}
