import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Track a past order",
  description: "Track an order from the previous Kareem Baksh store.",
  robots: { index: false },
};

export default function TrackOrderPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 text-lg sm:px-6 lg:py-24">
      <h1 className="display text-4xl sm:text-6xl">Track a past order</h1>
      <p className="mt-5 text-navy/80">For orders from our previous online store. Your tracking number is in your shipping email.</p>
      <form action="https://tools.usps.com/go/TrackConfirmAction" target="_blank" className="mt-10 rounded-3xl bg-paper p-5 sm:p-8">
        <label htmlFor="tracking" className="block font-medium">USPS tracking number</label>
        <input id="tracking" name="tLabels" required autoComplete="off" placeholder="9400 1118 9922 3407 7069 85" className="mt-2 min-h-12 w-full rounded-xl border border-navy/50 bg-white px-3 placeholder-zinc-500" />
        <button className="mt-5 min-h-12 w-full rounded-xl bg-navy px-6 font-medium text-cream transition-colors hover:bg-[#1b4a80]">Track on USPS</button>
      </form>
      <p className="mt-8">Lost, or not moving? Email <a href={`mailto:${SITE.email}`} className="font-medium underline underline-offset-4">{SITE.email}</a> with your order number.</p>
    </main>
  );
}
