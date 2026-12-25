import type { Metadata } from "next";
import Booking from "@/components/Booking";

export const metadata: Metadata = {
  title: { absolute: "KB Ecommerce" },
  alternates: { canonical: "/book" },
  description: "Book a free 30-minute consultation call with KB, with a free check of your seller account.",
};

export default function BookPage() {
  return <main><Booking heading="h1" /></main>;
}
