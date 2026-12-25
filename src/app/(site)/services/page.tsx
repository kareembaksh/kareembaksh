import type { Metadata } from "next";
import Booking from "@/components/Booking";
import ServiceTour from "@/components/ServiceTour";
import Letters from "@/components/Letters";
import PlatformRow from "@/components/PlatformRow";
import { shareImage } from "@/lib/share";

const description = "Store and brand management, LLC setup, wholesale approval, listings, ads, stock and account problems, on Amazon, eBay, Temu and beyond.";
const images = [shareImage("services", "You own the store. We run it. The services KB offers on seven platforms")];

export const metadata: Metadata = {
  title: "Services",
  alternates: { canonical: "/services" },
  description,
  openGraph: { type: "website", siteName: "KB Ecommerce", url: "/services", title: "Services", description, images },
  twitter: { card: "summary_large_image", images },
};

export default function ServicesPage() {
  return (
    <main>
      <section className="sky mx-2 rounded-[2rem] pt-16 text-center text-cream sm:mx-6 sm:rounded-[3rem] lg:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="letters-now t1 mx-auto max-w-3xl"><Letters>We do the work behind your store</Letters></h1>
          <p className="rise-1 mx-auto mt-6 max-w-md text-lg">Hand us the whole store or brand, or only the part you want off your desk.</p>
        </div>
        <PlatformRow className="mt-8 lg:mt-12" />
      </section>
      <div className="py-6 lg:py-12"><ServiceTour /></div>
      <Booking />
    </main>
  );
}
