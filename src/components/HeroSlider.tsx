"use client";

import { useState, useEffect, useRef, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { onHeroSlidesChange } from "@/lib/firestore";
import type { HeroSlide } from "@/lib/types";

// Built-in fallback slides - shown when the kb_heroslides collection is empty
// (or while it loads). Manage real slides from KB Panel > Settings > Hero Slider.
export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  { id: 1, badge: "New Collection", title: "Women's", highlight: "Bags & Purses", desc: "From evening clutches to everyday crossbody bags - 28 styles to match every mood and occasion.", cta: { label: "Shop Bags", href: "/products?category=Women%27s+Bags" }, secondary: { label: "View All", href: "/products" }, image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80", bg: "from-rose-50 via-white to-pink-50", active: true },
  { id: 2, badge: "Home Essentials", title: "Everything You Need", highlight: "For Your Home", desc: "Bedding, bath towels, kitchen supplies and storage for every room.", cta: { label: "Shop Home", href: "/products?category=Home+%26+Living" }, secondary: { label: "Kitchen & Dining", href: "/products?category=Kitchen+%26+Dining" }, image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80", bg: "from-blue-50 via-white to-indigo-50", active: true },
  { id: 3, badge: "Beauty & Style", title: "Fragrance, Hats", highlight: "& Accessories", desc: "Discover perfume gift sets, sun hats, pearl bracelets, and more to complete your look.", cta: { label: "Shop Beauty", href: "/products?category=Beauty+%26+Fragrance" }, secondary: { label: "Accessories", href: "/products?category=Accessories" }, image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800&q=80", bg: "from-amber-50 via-white to-orange-50", active: true },
  { id: 4, badge: "Outdoors & Sports", title: "Beach, Camping", highlight: "& Beyond", desc: "Beach chairs, umbrellas, picnic blankets, and golf gear - everything for your outdoor adventures.", cta: { label: "Shop Outdoors", href: "/products?category=Outdoors+%26+Sports" }, secondary: { label: "View All", href: "/products" }, image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", bg: "from-green-50 via-white to-teal-50", active: true },
];

const SWIPE = 70; // px a card must be dragged before it is dealt

export default function HeroSlider() {
  const [dbSlides, setDbSlides] = useState<HeroSlide[] | null>(null);
  const [current, setCurrent] = useState(0);
  const [touched, setTouched] = useState(false); // stops the auto-play for good
  const [paused, setPaused] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const start = useRef(0);
  const deck = useRef<HTMLDivElement>(null);

  // Real-time slides from Firestore (active only); fall back to defaults when empty
  useEffect(() => {
    const unsub = onHeroSlidesChange((slides) => setDbSlides(slides.filter(s => s.active !== false)));
    return () => unsub();
  }, []);

  const slides = dbSlides && dbSlides.length > 0 ? dbSlides : DEFAULT_HERO_SLIDES;
  const count = slides.length;
  const index = current % count;
  const slide = slides[index];

  useEffect(() => {
    if (touched || paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setCurrent(c => c + 1), 6000);
    return () => clearInterval(timer);
  }, [touched, paused, count]);

  function go(step: number) {
    setTouched(true);
    setCurrent(c => (c + step + count) % count);
  }

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (drag !== null) {
      setDrag(e.clientX - start.current);
    } else if (e.pointerType === "mouse" && deck.current) {
      const r = deck.current.getBoundingClientRect();
      deck.current.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`);
      deck.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
    }
  }

  function endDrag() {
    if (drag !== null && Math.abs(drag) > SWIPE) go(drag < 0 ? 1 : -1);
    setDrag(null);
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="on-colour overflow-hidden bg-rose-500 text-white"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 lg:min-h-[600px] lg:grid-cols-[6fr_5fr] lg:gap-16 lg:px-8 lg:py-14">
        <div className="lg:order-none">
          <h1 key={slide.id} className="display text-[clamp(2.25rem,5.6vw,4.5rem)]">
            <span className="line"><span>{slide.title}</span></span>
            <span className="line"><span style={{ animationDelay: "0.08s" }}>{slide.highlight}</span></span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed lg:min-h-[5.5rem]">{slide.desc}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={slide.cta.href} className="grid min-h-13 place-items-center rounded-lg bg-white px-7 font-semibold text-zinc-900 transition-colors hover:bg-zinc-900 hover:text-white">{slide.cta.label}</Link>
            {slide.secondary && (
              <Link href={slide.secondary.href} className="grid min-h-13 place-items-center rounded-lg border-2 border-white px-7 font-semibold transition-colors hover:bg-white hover:text-zinc-900">{slide.secondary.label}</Link>
            )}
          </div>
        </div>

        <div>
          <div
            ref={deck}
            onPointerMove={onMove}
            onPointerLeave={() => { deck.current?.style.setProperty("--rx", "0deg"); deck.current?.style.setProperty("--ry", "0deg"); }}
            onPointerDown={(e) => { start.current = e.clientX; setDrag(0); setTouched(true); e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerUp={endDrag}
            onPointerCancel={() => setDrag(null)}
            className="relative mx-auto aspect-[5/4] w-[86%] cursor-grab touch-pan-y select-none active:cursor-grabbing lg:aspect-[5/6] lg:w-[82%]"
            style={{ perspective: "1100px" }}
          >
            {slides.map((s, i) => {
              const depth = (i - index + count) % count; // 0 is the front card
              const front = depth === 0;
              const back = Math.min(depth, 3);
              const pull = front && drag !== null ? drag : 0;
              return (
                <div
                  key={s.id}
                  aria-hidden={!front}
                  className={`absolute inset-0 overflow-hidden rounded-2xl bg-zinc-900 shadow-2xl ease-out ${drag !== null && front ? "" : "transition-transform duration-500"}`}
                  style={{
                    zIndex: count - depth,
                    transform: front
                      ? `translateX(${pull}px) rotate(${pull / 28}deg) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))`
                      : `translate(${back * 6}%, ${back * -1.5}%) rotate(${back * 4}deg) scale(${1 - back * 0.05})`,
                    visibility: depth > 3 ? "hidden" : undefined,
                  }}
                >
                  <Image src={s.image} alt={front ? s.highlight : ""} fill draggable={false} priority={i === 0} sizes="(max-width: 1024px) 86vw, 40vw" className="object-cover" />
                  <span className="absolute bottom-4 left-4 rounded-md bg-white px-3 py-1.5 text-sm font-semibold text-zinc-900">{s.badge}</span>
                </div>
              );
            })}
          </div>
          {count > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <button type="button" onClick={() => go(-1)} aria-label="Previous collection" className="grid h-11 w-11 place-items-center rounded-full border-2 border-white transition-colors hover:bg-white hover:text-zinc-900">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <p className="min-w-12 text-center font-semibold tabular-nums">{index + 1} of {count}</p>
              <button type="button" onClick={() => go(1)} aria-label="Next collection" className="grid h-11 w-11 place-items-center rounded-full border-2 border-white transition-colors hover:bg-white hover:text-zinc-900">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
