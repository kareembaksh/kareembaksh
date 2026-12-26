"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { RESULTS } from "@/lib/proof";
import PlatformIcon from "./PlatformIcon";

const arrow = "grid h-12 w-12 place-items-center rounded-full border border-navy/40 transition-colors hover:bg-navy hover:text-cream disabled:pointer-events-none disabled:opacity-35";

/** One client dashboard at a time. Swipe, or use the arrows and dots. */
export default function ResultSlides() {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth });
  };

  return (
    <div role="group" aria-label="Client dashboards" className="mt-8 lg:mt-10">
      <ul ref={track} tabIndex={0} onScroll={e => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="slides flex snap-x snap-mandatory overflow-x-auto rounded-[2rem] motion-safe:scroll-smooth">
        {RESULTS.map((r, i) => (
          <li key={r.image} aria-label={`${i + 1} of ${RESULTS.length}`} className="w-full flex-none snap-center px-px">
            <p className="flex items-center justify-center gap-2.5 text-lg font-medium"><PlatformIcon name={r.platform} className="h-7 w-7" />{r.platform} client store</p>
            <h3 className="t2 mt-3 text-center"><span className="text-[#08794a]">{r.headline.value}</span> {r.headline.unit}</h3>
            <p className="mt-3 text-center text-lg text-navy/80">{r.period}</p>
            <dl className="mt-4 flex justify-center gap-8 text-lg">
              {r.figures.map(f => <div key={f.label} className="flex gap-2"><dt className="text-navy/80">{f.label}</dt><dd className="font-medium">{f.value}</dd></div>)}
            </dl>
            <a href={r.image} target="_blank" className="sky sky-soft mt-7 block rounded-[2rem] p-3 sm:p-6 lg:p-8">
              <Image src={r.image} width={r.width} height={r.height} unoptimized alt={`${r.platform} Seller Center: ${r.headline.value} ${r.headline.unit}, ${r.period}`} className="w-full rounded-lg shadow-[0_16px_40px_rgb(7_26_49/0.25)] sm:rounded-2xl" />
              <span className="mt-3 block text-center font-medium text-navy underline underline-offset-4 sm:mt-5"><span className="rounded-full bg-white px-4 py-2">Open full size</span></span>
            </a>
          </li>
        ))}
      </ul>
      {RESULTS.length > 1 && (
        <div className="mt-5 flex items-center justify-center gap-5">
          <button type="button" aria-label="Previous dashboard" disabled={at === 0} onClick={() => go(at - 1)} className={arrow}><Chevron d="M15 5l-7 7 7 7" /></button>
          <div className="flex">
            {RESULTS.map((r, i) => (
              <button key={r.image} type="button" aria-label={`Dashboard ${i + 1}`} aria-current={i === at} onClick={() => go(i)} className="grid h-11 min-w-7 place-items-center">
                <span className={`h-2.5 rounded-full transition-all ${i === at ? "w-7 bg-[#08794a]" : "w-2.5 bg-navy/45"}`} />
              </button>
            ))}
          </div>
          <button type="button" aria-label="Next dashboard" disabled={at === RESULTS.length - 1} onClick={() => go(at + 1)} className={arrow}><Chevron d="M9 5l7 7-7 7" /></button>
        </div>
      )}
    </div>
  );
}

const Chevron = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6"><path d={d} /></svg>;
