"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PLATFORM_PAGES, platformPath } from "@/lib/platforms";
import Letters from "./Letters";
import PlatformIcon from "./PlatformIcon";

const DESK = PLATFORM_PAGES;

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
    const t = setTimeout(() => setI(n => (n + 1) % DESK.length), 7000);
    return () => clearTimeout(t);
  }, [auto, i]);

  const p = DESK[i];

  return (
    <section ref={root} id="platforms" className="scroll-mt-18 py-16 lg:py-28">
      <h2 data-rise="" data-letters="" className="t2 mx-auto max-w-3xl px-4 text-center"><Letters>Every platform costs you in its own way</Letters></h2>
      <p data-rise="" className="mx-auto mt-5 max-w-lg px-4 text-center text-lg text-navy/80">Pick one to see what goes wrong there, and what we do about it.</p>
      <div data-rise="" className="mx-auto mt-10 max-w-4xl px-4 sm:px-6">
        <div role="group" aria-label="Choose a platform" className="mb-4 flex flex-wrap justify-center gap-2">
          {DESK.map((d, n) => (
            <button
              key={d.name}
              type="button"
              aria-pressed={n === i}
              onClick={() => { picked.current = true; setAuto(false); setI(n); }}
              className={`relative flex min-h-11 items-center gap-2 overflow-hidden rounded-xl pl-2.5 pr-3.5 font-medium transition-colors ${n === i ? "bg-navy text-cream" : "bg-paper text-navy hover:bg-[#e6f4ec]"}`}
            >
              <span key={n === i ? "on" : "off"} className={`grid h-7 w-7 place-items-center ${n === i ? "grow-in rounded-md bg-white" : ""}`}><PlatformIcon name={d.name} /></span>
              {d.name}
              {n === i && auto && <span aria-hidden="true" className="tab-time absolute inset-x-0 bottom-0 h-1 bg-brand" />}
            </button>
          ))}
        </div>
        <div className="rounded-3xl bg-paper p-5 sm:p-8">
          <h3 key={p.name} className="write-in t3">{p.headline}</h3>
          {/* All platforms share one grid cell, so the box keeps the height of the longest */}
          <div className="mt-5 grid">
            {DESK.map(d => (
              <ul key={d.name} className={`col-start-1 row-start-1 grid content-start gap-4 ${d === p ? "" : "invisible"}`}>
                {d.pains.slice(0, 3).map((x, n) => (
                  <li key={x.title} className={`grid gap-1.5 rounded-2xl bg-white p-4 sm:grid-cols-2 sm:gap-6 sm:p-5 ${d === p ? "check-in" : ""}`} style={{ animationDelay: `${0.15 + n * 0.2}s` }}>
                    <p className="text-lg font-medium leading-snug">{x.title}</p>
                    <p className="flex gap-2.5">
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 flex-none"><circle cx="12" cy="12" r="12" fill="#08794a" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#fff" strokeWidth="2.4" /></svg>
                      {x.fix}
                    </p>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <p className="mt-6 text-center"><Link href={platformPath(p.name)} className="inline-block py-1 text-lg font-medium underline underline-offset-4">All {p.name} problems we fix</Link></p>
      </div>
    </section>
  );
}
