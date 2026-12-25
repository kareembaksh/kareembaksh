import type { Metadata } from "next";
import Booking from "@/components/Booking";
import { shareImage } from "@/lib/share";

const description = "Book a free 30-minute consultation call with KB, with a free check of your seller account.";
const images = [shareImage("book", "Your free 30-minute call: your goals, a free account check and your plan")];

export const metadata: Metadata = {
  title: { absolute: "KB Ecommerce" },
  alternates: { canonical: "/book" },
  description,
  openGraph: { type: "website", siteName: "KB Ecommerce", url: "/book", title: "Free consultation call", description, images },
  twitter: { card: "summary_large_image", images },
};

export default function BookPage() {
  return <main><Booking heading="h1" /></main>;
}
