"use client";

import { useEffect, useRef, useState } from "react";
import { SERVICES } from "@/lib/site";
import Scene from "./Scene";

const GROUND = ["bg-mint", "bg-[#ffe3db]", "bg-[#dbe9f6]"];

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
          <section key={s.id} id={s.id} data-service className="flex scroll-mt-24 flex-col justify-center py-10 lg:min-h-[82vh] lg:py-0">
            <div className={`mb-6 min-h-80 overflow-hidden rounded-2xl lg:hidden ${GROUND[n % 3]}`}><Scene id={s.id} on={seen.includes(n)} /></div>
            <h2 className="display text-4xl lg:text-5xl">{s.name}</h2>
            <p className="mt-4 text-lg text-zinc-600">{s.problem}</p>
            <p className="mt-3 text-lg">{s.work}</p>
            <ul className="mt-6 border-t border-zinc-300">
              {s.get.map(g => <li key={g} className="border-b border-zinc-300 py-3 font-semibold">{g}</li>)}
            </ul>
          </section>
        ))}
      </div>
      <div className="hidden lg:block">
        <div className={`sticky top-28 h-[calc(100vh-9rem)] max-h-[680px] overflow-hidden rounded-3xl transition-colors duration-700 ${GROUND[active % 3]}`}>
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
