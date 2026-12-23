import type { Metadata } from "next";
import Booking from "@/components/Booking";
import ServiceTour from "@/components/ServiceTour";
import { PLATFORMS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Listings, ads, store setup, stock, account problems and new platforms, for sellers on Amazon, eBay, Temu and beyond.",
};

export default function ServicesPage() {
  return (
    <main>
      <section className="overflow-hidden bg-navy pb-8 pt-12 text-white lg:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="display text-5xl lg:text-7xl"><span className="line"><span>Six ways we help</span></span><span className="line"><span style={{ animationDelay: ".1s" }}>you sell more</span></span></h1>
          <p className="mt-6 max-w-xl text-lg">Take one, or bring the whole store. Each one starts with the same 30‑minute call.</p>
        </div>
        <div className="mt-12 overflow-hidden border-t border-white/20 pt-6">
          <p className="sr-only">Platforms: {PLATFORMS.join(", ")}</p>
          <div aria-hidden="true" className="drift flex w-max text-3xl font-bold text-brand lg:text-4xl">
            {[0, 1].map(k => <div key={k} className="flex flex-none">{PLATFORMS.map(p => <span key={p} className="px-6">{p}</span>)}</div>)}
          </div>
        </div>
      </section>
      <div className="py-6 lg:py-12"><ServiceTour /></div>
      <Booking />
    </main>
  );
}
