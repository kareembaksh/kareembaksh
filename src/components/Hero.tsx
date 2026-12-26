import Link from "next/link";
import { RESULTS } from "@/lib/proof";
import BookButton from "./BookButton";
import Letters from "./Letters";
import PlatformRow from "./PlatformRow";
import ProfitPlanner from "./ProfitPlanner";

const num = (s: string) => +s.replace(/[^0-9.]/g, "");
const sales = RESULTS.reduce((sum, r) => sum + num(r.headline.value), 0);
const orders = RESULTS.reduce((sum, r) => sum + num(r.figures.find(f => f.label === "Orders")!.value), 0);

export default function Hero() {
  return (
    <>
      <section className="hero-ground px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-20 lg:pt-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <h1 className="letters-now t1">
              <span className="block"><Letters>Scale your revenue.</Letters></span>{" "}
              <span className="block text-profit"><Letters>Keep more profit.</Letters></span>
            </h1>
            <p className="rise-1 mt-6 max-w-xl text-lg leading-snug sm:text-xl">We set a profit margin goal for your store, fix what eats into it, and then grow your sales on Amazon, Temu, eBay, Walmart and beyond.</p>
            <div className="rise-2 mt-8 flex flex-wrap gap-3">
              <BookButton />
              <Link href="/#profit" className="btn inline-flex min-h-12 items-center justify-center rounded-xl border border-navy/40 px-5 font-medium">See where profit goes</Link>
            </div>
          </div>
          <div className="rise-3"><ProfitPlanner /></div>
        </div>
      </section>
      <section aria-label="Client results" className="sky px-4 py-8 text-cream sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto grid max-w-7xl items-center gap-6 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:gap-10">
          <p><span className="t2 block text-mint">${Math.floor(sales / 1000)}K+</span>in sales for {RESULTS.length} client stores</p>
          <p><span className="t2 block text-mint">{orders.toLocaleString("en-US")}</span>orders in those stores</p>
          <p><span className="t2 block text-mint">12 weeks</span>on Temu, {RESULTS[0].period}</p>
          <Link href="/#results" className="py-1 text-lg font-medium underline underline-offset-4 sm:col-span-3 lg:col-span-1">See the dashboards</Link>
        </div>
      </section>
      <PlatformRow />
    </>
  );
}
