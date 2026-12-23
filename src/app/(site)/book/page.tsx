import type { Metadata } from "next";
import Booking from "@/components/Booking";

export const metadata: Metadata = {
  title: { absolute: "KB Ecommerce" },
  alternates: { canonical: "/book" },
  description: "Book a 30-minute call with KB about running your store or brand.",
};

export default function BookPage() {
  return <main><Booking heading="h1" /></main>;
}
