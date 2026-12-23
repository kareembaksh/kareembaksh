import type { Metadata } from "next";
import Booking from "@/components/Booking";

export const metadata: Metadata = {
  title: "Book a call",
  description: "Book a 30-minute ecommerce consultation with KB.",
};

export default function BookPage() {
  return <main><Booking heading="h1" /></main>;
}
