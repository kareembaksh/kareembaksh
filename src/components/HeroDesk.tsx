"use client";

import { useEffect, useState } from "react";
import BookButton from "./BookButton";
import Mug from "./Mug";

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
    <section className="overflow-hidden bg-navy text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-24 lg:pt-14">
        <div>
          <h1 className="display text-[clamp(2.6rem,6vw,4.75rem)]">
            <span className="sr-only">Sell better on Amazon, eBay, Temu and every other platform</span>
            <span aria-hidden="true">
              Sell better on
              <span className="line text-brand"><span key={p.name}>{p.name}</span></span>
            </span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">KB is a consultancy for ecommerce sellers. Bring us one store or five, and leave a 30‑minute call knowing what to fix first.</p>
          <BookButton className="mt-8" />
        </div>

        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div role="group" aria-label="Choose a platform" className="mb-4 flex flex-wrap gap-2">
            {DESK.map((d, n) => (
              <button
                key={d.name}
                type="button"
                aria-pressed={n === i}
                onClick={() => { setI(n); setTouched(true); }}
                className={`min-h-11 rounded-lg px-3.5 text-[15px] font-semibold transition-colors ${n === i ? "bg-brand text-navy" : "bg-white/12 hover:bg-white/25"}`}
              >
                {d.name}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-white p-4 text-navy sm:p-6">
            <div className="grid grid-cols-[2fr_3fr] items-center gap-4 sm:gap-6">
              <div className="grid aspect-square place-items-center overflow-hidden rounded-xl bg-mint">
                <Mug key={p.name} className="grow-in w-4/5" />
              </div>
              <div className="min-h-32 sm:min-h-36">
                <p className="text-zinc-600"><s className="decoration-coral decoration-2">Premium Mug Best Gift!!</s></p>
                <p key={p.name} className="write-in mt-2 text-xl font-bold leading-snug sm:text-2xl">{p.title}</p>
              </div>
            </div>
            <ul key={p.name} className="mt-5 grid gap-1 border-t border-zinc-200 pt-3">
              {p.checks.map((c, n) => (
                <li key={c} className="check-in flex items-center gap-3 py-1.5 font-medium" style={{ animationDelay: `${0.35 + n * 0.28}s` }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 flex-none"><circle cx="12" cy="12" r="12" fill="#2ec4a6" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#102a43" strokeWidth="2.6" pathLength="1" className="tick" style={{ animationDelay: `${0.5 + n * 0.28}s` }} /></svg>
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-sm text-white/80">A sample product, showing what we look at on each platform.</p>
        </div>
      </div>
    </section>
  );
}
