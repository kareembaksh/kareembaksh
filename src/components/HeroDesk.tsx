"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookButton from "./BookButton";
import Mug from "./Mug";
import PlatformIcon from "./PlatformIcon";
import PlatformRow from "./PlatformRow";

const DESK = [
  { name: "Amazon", title: "Enamel camping mug, 12 oz, steel", checks: ["Main photo fills the frame", "Search terms match what buyers type", "Ads skip searches that never sell"] },
  { name: "eBay", title: "Enamel Camping Mug 12oz Steel Red Outdoor New", checks: ["Title uses its 80 characters well", "Item specifics are filled in", "Ad rate leaves room for profit"] },
  { name: "Temu", title: "Enamel mug for camping, 12 oz", checks: ["Price still leaves a profit", "Photos show the real size", "Stock count is right"] },
  { name: "Walmart", title: "Enamel Steel Camping Mug, 12 oz, Red", checks: ["Attributes filled in for filters", "Price agrees with your other stores", "Delivery promise you can keep"] },
  { name: "Etsy", title: "Red enamel mug for campers, 12 oz", checks: ["All 13 tags are used", "Photos show it in use", "Shop policies are filled in"] },
  { name: "Shopify", title: "The Camp Mug, 12 oz", checks: ["Page opens fast on a phone", "Delivery cost is shown early", "Buyers can pay as a guest"] },
  { name: "TikTok Shop", title: "Camp mug that survives a drop, 12 oz", checks: ["Video shows the product first", "Product is linked in each video", "Samples are ready for creators"] },
];

/** Headline and sample listing share one platform choice, so both change together. */
export default function HeroDesk() {
  const [i, setI] = useState(0);
  const [touched, setTouched] = useState(false);
  const [paused, setPaused] = useState(false);
  const p = DESK[i];

  useEffect(() => {
    if (touched || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI(n => (n + 1) % DESK.length), 4200);
    return () => clearInterval(t);
  }, [touched, paused]);

  return (
    <section className="sky mx-2 rounded-[2rem] px-4 pb-8 pt-14 text-cream sm:mx-6 sm:rounded-[3rem] lg:pb-10 lg:pt-20">
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="display text-[clamp(2.75rem,7.4vw,5.25rem)]">
          <span className="sr-only">We run your store and brand on Amazon, eBay, Temu and every other platform</span>
          <span aria-hidden="true">
            <span className="line"><span>We run your</span></span>
            <span className="line"><span key={p.name}>{p.name}{p.name === "TikTok Shop" ? "" : " store"}</span></span>
          </span>
        </h1>
        <p className="rise-1 mx-auto mt-5 max-w-lg text-lg leading-snug">KB manages ecommerce stores and brands, from listings and ads to stock and account problems. You stay the owner.</p>
        <div className="rise-2 mt-7 flex flex-wrap justify-center gap-3">
          <BookButton look="light" />
          <Link href="/services" className="inline-grid min-h-12 place-items-center rounded-xl border border-cream px-5 font-medium transition-colors hover:bg-cream hover:text-navy">See our services</Link>
        </div>
      </div>

      <div className="rise-3 mx-auto mt-12 max-w-2xl lg:mt-14" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div role="group" aria-label="Choose a platform" className="mb-4 flex flex-wrap justify-center gap-2 lg:-mx-32">
          {DESK.map((d, n) => (
            <button
              key={d.name}
              type="button"
              aria-pressed={n === i}
              onClick={() => { setI(n); setTouched(true); }}
              className={`flex min-h-11 items-center gap-2 rounded-xl pl-2.5 pr-3.5 font-medium transition-colors ${n === i ? "bg-navy text-cream" : "bg-white text-navy hover:bg-paper"}`}
            >
              <span key={n === i ? "on" : "off"} className={`grid h-7 w-7 place-items-center ${n === i ? "grow-in rounded-md bg-white" : ""}`}><PlatformIcon name={d.name} /></span>
              {d.name}
            </button>
          ))}
        </div>
        <div className="rounded-3xl bg-white p-4 text-navy shadow-[0_24px_60px_rgb(7_26_49/0.28)] sm:p-6">
          <div className="grid grid-cols-[2fr_3fr] items-center gap-4 sm:gap-6">
            <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-[#e4effc] sm:aspect-[5/4]">
              <Mug key={p.name} className="grow-in w-3/4" />
            </div>
            <div className="min-h-32 sm:min-h-36">
              <p className="text-navy/70"><s className="decoration-coral decoration-2">Premium Mug Best Gift!!</s></p>
              <p key={p.name} className="write-in mt-2 text-xl font-medium leading-snug sm:text-2xl">{p.title}</p>
            </div>
          </div>
          <ul key={p.name} className="mt-5 grid gap-1 border-t border-navy/15 pt-3">
            {p.checks.map((c, n) => (
              <li key={c} className="check-in flex items-center gap-3 py-1.5" style={{ animationDelay: `${0.35 + n * 0.28}s` }}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 flex-none"><circle cx="12" cy="12" r="12" fill="#2c6fc0" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#fff" strokeWidth="2.4" pathLength="1" className="tick" style={{ animationDelay: `${0.5 + n * 0.28}s` }} /></svg>
                {c}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-center text-sm text-navy">A sample product, showing what we look after on each platform.</p>
      </div>
      <PlatformRow className="-mx-4 mt-10 lg:mt-14" />
    </section>
  );
}
