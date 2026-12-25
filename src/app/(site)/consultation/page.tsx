import type { Metadata } from "next";
import Booking from "@/components/Booking";
import { shareImage } from "@/lib/share";

const title = "Book your free 30-minute consultation";
const description = "Book a free 30-minute consultation call with KB, with a free check of your seller account.";
const images = [shareImage("consultation", title)];

/** The booking page under a second address, for Facebook posts that need their own picture. Search engines are sent to /book. */
export const metadata: Metadata = {
  title: { absolute: "KB Ecommerce" },
  alternates: { canonical: "/book" },
  description,
  openGraph: { type: "website", siteName: "KB Ecommerce", url: "/consultation", title, description, images },
  twitter: { card: "summary_large_image", title, images },
};

export default function ConsultationPage() {
  return <main><Booking heading="h1" /></main>;
}
