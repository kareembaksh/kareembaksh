import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { AuthProvider } from "@/lib/authContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { QuickViewProvider } from "@/components/QuickView";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "Kareem Baksh Store",
  description: "Shop women's bags, beauty, home essentials, kitchen, and outdoor gear at Kareem Baksh Store. Free shipping on all orders.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} h-full`}>
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-white antialiased font-sans">
        <AuthProvider>
          <CartProvider>
            <QuickViewProvider>
              <Navbar />
              <div className="flex-1">{children}</div>
              <Footer />
            </QuickViewProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
