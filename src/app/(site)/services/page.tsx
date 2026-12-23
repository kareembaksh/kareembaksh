import type { Metadata } from "next";
import Booking from "@/components/Booking";
import ServiceTour from "@/components/ServiceTour";
import Letters from "@/components/Letters";
import PlatformRow from "@/components/PlatformRow";

export const metadata: Metadata = {
  title: "Services",
  alternates: { canonical: "/services" },
  description: "Store and brand management, LLC setup, wholesale approval, listings, ads, stock and account problems, on Amazon, eBay, Temu and beyond.",
};

export default function ServicesPage() {
  return (
    <main>
      <section className="sky mx-2 rounded-[2rem] pb-8 pt-16 text-center text-cream sm:mx-6 sm:rounded-[3rem] lg:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="letters-now display mx-auto max-w-3xl text-5xl lg:text-7xl"><Letters>We do the work behind your store</Letters></h1>
          <p className="rise-1 mx-auto mt-6 max-w-md text-lg">Hand us the whole store or brand, or only the part you want off your desk.</p>
        </div>
        <PlatformRow className="mt-14 pt-2 lg:mt-24" />
      </section>
      <div className="py-6 lg:py-12"><ServiceTour /></div>
      <Booking />
    </main>
  );
}
