"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookButton from "./BookButton";
import Letters from "./Letters";
import PlatformRow from "./PlatformRow";
import Scene from "./Scene";

/** "We run your …", each with the picture that goes with it */
const JOBS = [
  { id: "manage", word: "store" },
  { id: "listings", word: "product listings" },
  { id: "ads", word: "ads" },
  { id: "brand", word: "brand" },
  { id: "stock", word: "stock" },
  { id: "account", word: "seller account" },
];

export default function Hero() {
  const [i, setI] = useState(0);
  // The picture starts in its "before" state, then plays
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 400);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI(n => (n + 1) % JOBS.length), JOBS[i].id === "stock" ? 6200 : 4500);
    return () => clearTimeout(t);
  }, [i, paused]);

  const job = JOBS[i];

  return (
    <section className="sky mx-2 rounded-[2rem] px-4 pb-8 pt-10 text-cream sm:mx-6 sm:rounded-[3rem] sm:px-8 lg:px-14 lg:pb-10 lg:pt-14">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <h1 className="display text-[clamp(2.7rem,5.6vw,5rem)]">
            <span className="sr-only">We run your store, brand, product listings, ads, stock and seller account</span>
            <span aria-hidden="true">
              <span className="line"><span>We run your</span></span>
              <span key={job.id} className="job block whitespace-nowrap"><Letters>{job.word}</Letters></span>
            </span>
          </h1>
          <p className="rise-1 mt-6 max-w-lg text-lg leading-snug sm:text-xl">KB manages ecommerce stores and brands day to day, on Amazon, eBay, Temu and beyond. You stay the owner.</p>
          <div className="rise-2 mt-8 flex flex-wrap gap-3">
            <BookButton look="light" />
            <Link href="/services" className="inline-grid min-h-12 place-items-center rounded-xl border border-cream px-5 font-medium transition-colors hover:bg-cream hover:text-navy">See our services</Link>
          </div>
        </div>

        <div className="rise-3" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="float relative h-[400px] lg:h-[460px]">
            {JOBS.map((j, n) => (
              <div key={j.id} aria-hidden={n !== i} className={`absolute inset-0 transition duration-500 ${n === i ? "" : "invisible translate-y-8 opacity-0"}`}><Scene id={j.id} on={ready && n === i} bare /></div>
            ))}
          </div>
        </div>
      </div>
      <PlatformRow className="-mx-4 mt-10 sm:-mx-8 lg:-mx-14 lg:mt-12" />
    </section>
  );
}
