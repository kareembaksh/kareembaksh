"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { platformPath } from "@/lib/platforms";
import Letters from "./Letters";
import Mug from "./Mug";
import PlatformIcon from "./PlatformIcon";

const DESK = [
  { name: "Amazon", title: "Enamel camping mug, 12 oz, steel", checks: ["Main photo fills the frame", "Search terms match what buyers type", "Ads skip searches that never sell"] },
  { name: "eBay", title: "Enamel Camping Mug 12oz Steel Red Outdoor New", checks: ["Title uses its 80 characters well", "Item specifics are filled in", "Ad rate leaves room for profit"] },
  { name: "Temu", title: "Enamel mug for camping, 12 oz", checks: ["Price still leaves a profit", "Photos show the real size", "Stock count is right"] },
  { name: "Walmart", title: "Enamel Steel Camping Mug, 12 oz, Red", checks: ["Attributes filled in for filters", "Price agrees with your other stores", "Delivery promise you can keep"] },
  { name: "Etsy", title: "Red enamel mug for campers, 12 oz", checks: ["All 13 tags are used", "Photos show it in use", "Shop policies are filled in"] },
  { name: "Shopify", title: "The Camp Mug, 12 oz", checks: ["Page opens fast on a phone", "Delivery cost is shown early", "Buyers can pay as a guest"] },
  { name: "TikTok Shop", title: "Camp mug that survives a drop, 12 oz", checks: ["Video shows the product first", "Product is linked in each video", "Samples are ready for creators"] },
];

/** Pick a platform to see what we look after there, shown on one sample product. */
export default function PlatformDesk() {
  const [i, setI] = useState(0);
  // Goes round by itself while it is on screen, until someone picks a platform
  const [auto, setAuto] = useState(false);
  const picked = useRef(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setAuto(e.isIntersecting && !picked.current), { threshold: 0.4 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setI(n => (n + 1) % DESK.length), 4500);
    return () => clearTimeout(t);
  }, [auto, i]);

  const p = DESK[i];

  return (
    <section ref={root} id="platforms" className="scroll-mt-18 py-16 lg:py-28">
      <h2 data-rise="" data-letters="" className="t2 mx-auto max-w-3xl px-4 text-center"><Letters>Every platform has its own rules</Letters></h2>
      <p data-rise="" className="mx-auto mt-5 max-w-lg px-4 text-center text-lg text-navy/80">Pick one to see what we look after there.</p>
      <div data-rise="" className="mx-auto mt-10 max-w-2xl px-4 sm:px-6">
        <div role="group" aria-label="Choose a platform" className="mb-4 flex flex-wrap justify-center gap-2 lg:-mx-32">
          {DESK.map((d, n) => (
            <button
              key={d.name}
              type="button"
              aria-pressed={n === i}
              onClick={() => { picked.current = true; setAuto(false); setI(n); }}
              className={`relative flex min-h-11 items-center gap-2 overflow-hidden rounded-xl pl-2.5 pr-3.5 font-medium transition-colors ${n === i ? "bg-navy text-cream" : "bg-paper text-navy hover:bg-[#e4effc]"}`}
            >
              <span key={n === i ? "on" : "off"} className={`grid h-7 w-7 place-items-center ${n === i ? "grow-in rounded-md bg-white" : ""}`}><PlatformIcon name={d.name} /></span>
              {d.name}
              {n === i && auto && <span aria-hidden="true" className="tab-time absolute inset-x-0 bottom-0 h-1 bg-brand" />}
            </button>
          ))}
        </div>
        <div className="sky sky-soft rounded-[2rem] p-4 sm:p-8"><div className="rounded-3xl bg-white p-4 text-navy shadow-[0_18px_44px_rgb(7_26_49/0.2)] sm:p-6">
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
        </div></div>
        <p className="mt-6 text-center"><Link href={platformPath(p.name)} className="inline-block py-1 text-lg font-medium underline underline-offset-4">What we do on {p.name}</Link></p>
      </div>
    </section>
  );
}
