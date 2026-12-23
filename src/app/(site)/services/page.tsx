import type { Metadata } from "next";
import Booking from "@/components/Booking";
import ServiceTour from "@/components/ServiceTour";
import PlatformRow from "@/components/PlatformRow";

export const metadata: Metadata = {
  title: "Services",
  description: "Store and brand management, listings, ads, setup, stock and account problems, on Amazon, eBay, Temu and beyond.",
};

export default function ServicesPage() {
  return (
    <main>
      <section className="sky mx-2 rounded-[2rem] pb-8 pt-16 text-center text-cream sm:mx-6 sm:rounded-[3rem] lg:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="display text-5xl lg:text-7xl"><span className="line"><span>We do the work</span></span><span className="line"><span style={{ animationDelay: ".1s" }}>behind your store</span></span></h1>
          <p className="rise-1 mx-auto mt-6 max-w-md text-lg">Hand us the whole store or brand, or only the part you want off your desk.</p>
        </div>
        <PlatformRow className="mt-14 pt-2 lg:mt-24" />
      </section>
      <div className="py-6 lg:py-12"><ServiceTour /></div>
      <Booking />
    </main>
  );
}
