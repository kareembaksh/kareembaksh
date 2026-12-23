"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/lib/site";
import Letters from "./Letters";
import Scene from "./Scene";
import ServiceIcon from "./ServiceIcon";

/** Scroll through the services: the picture stays put and plays the one being read. On phones each has its own. */
export default function ServiceTour() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<number[]>([]);

  useEffect(() => {
    const items = [...root.current!.querySelectorAll<HTMLElement>("[data-service]")];
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const n = items.indexOf(e.target as HTMLElement);
        setActive(n);
        setSeen(s => (s.includes(n) ? s : [...s, n]));
      }
    }, { rootMargin: "-45% 0px -45% 0px" });
    items.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-2 lg:gap-16 lg:px-8">
      <div>
        {SERVICES.map((s, n) => (
          <section key={s.id} id={s.id} data-service className={`flex scroll-mt-24 flex-col justify-center py-10 transition-opacity duration-500 lg:min-h-[82vh] lg:py-0 ${n === active ? "" : "lg:opacity-50"}`}>
            <div className="sky sky-soft mb-6 min-h-80 rounded-[2rem] lg:hidden"><Scene id={s.id} on={seen.includes(n)} /></div>
            <h2 data-rise="" data-letters="" className="display flex items-center gap-4 text-[clamp(1.9rem,8.6vw,3.5rem)]">
              <span className="job-icon grid h-14 w-14 flex-none place-items-center rounded-2xl bg-navy text-cream lg:h-18 lg:w-18"><ServiceIcon id={s.id} className="h-8 w-8 lg:h-10 lg:w-10" /></span>
              <span><Letters>{s.name}</Letters></span>
            </h2>
            <p className="mt-6 text-lg text-navy/75">{s.problem}</p>
            <p className="mt-3 text-lg">{s.work}</p>
            <ul className="mt-6 border-t border-navy/15">
              {s.get.map(g => <li key={g} className="border-b border-navy/15 py-3 font-medium">{g}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <div className="hidden lg:block">
        <div className="sky sky-soft sticky! top-24 h-[calc(100vh-8rem)] max-h-[680px] rounded-[2.5rem]">
          {SERVICES.map((s, n) => (
            <div key={s.id} aria-hidden={n !== active} className={`absolute inset-0 transition duration-500 ${n === active ? "" : n < active ? "invisible -translate-y-16 opacity-0" : "invisible translate-y-16 opacity-0"}`}>
              <Scene id={s.id} on={n === active} />
            </div>
          ))}
          <div aria-hidden="true" className="absolute right-5 top-1/2 grid -translate-y-1/2 gap-2">
            {SERVICES.map((s, n) => <i key={s.id} className={`w-2 rounded-full bg-navy transition-all duration-300 ${n === active ? "h-8" : "h-2 opacity-40"}`} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
