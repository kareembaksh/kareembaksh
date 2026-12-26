"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SERVICES } from "@/lib/site";
import BookButton from "./BookButton";
import KbMark from "./KbMark";
import ServiceIcon from "./ServiceIcon";

const LINKS = [
  { label: "Platforms", href: "/#platforms" },
  { label: "How it works", href: "/#week" },
  { label: "FAQ", href: "/#questions" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/book#contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [services, setServices] = useState(false);
  const drop = useRef<HTMLDivElement>(null);
  const shut = () => { setOpen(false); setServices(false); };

  useEffect(() => {
    if (!services && !open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setServices(false); } };
    const press = (e: PointerEvent) => { if (drop.current?.offsetParent && !drop.current.contains(e.target as Node)) setServices(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", press);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", press); };
  }, [services, open]);

  const list = SERVICES.map(s => (
    <li key={s.id}>
      <Link href={`/services#${s.id}`} onClick={shut} className="flex min-h-12 items-center gap-3 rounded-xl px-3 font-medium transition-colors hover:bg-[#e6f4ec]"><ServiceIcon id={s.id} />{s.name}</Link>
    </li>
  ));
  const arrow = <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={`w-3 transition-transform ${services ? "rotate-180" : ""}`}><path d="M1.5 1.5L6 6l4.5-4.5" /></svg>;

  return (
    <header className="sticky top-0 z-50 bg-cream/95 text-navy backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8 xl:gap-8">
        <Link href="/" onClick={shut} className="flex items-center gap-3" aria-label="KB, home">
          <KbMark />
          <span className="display text-2xl">Ecommerce</span>
        </Link>
        <nav aria-label="Main" className="mr-auto hidden items-center gap-5 whitespace-nowrap lg:flex xl:gap-7">
          <div ref={drop} className="relative" onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setServices(false); }}>
            <button type="button" aria-expanded={services} aria-controls="services-menu" onClick={() => setServices(!services)} className="navlink flex items-center gap-2 py-2 font-medium">Services {arrow}</button>
            {services && (
              <div id="services-menu" className="menu-in absolute -left-4 top-full mt-3 w-[34rem] rounded-3xl bg-white p-4 shadow-[0_24px_60px_rgb(7_26_49/0.22)]">
                <ul className="grid grid-cols-2 gap-1">{list}</ul>
                <Link href="/services" onClick={shut} className="mt-3 grid min-h-12 place-items-center rounded-xl bg-paper font-medium transition-colors hover:bg-navy hover:text-cream">See all services</Link>
              </div>
            )}
          </div>
          {LINKS.map(l => <Link key={l.href} href={l.href} onClick={shut} className="navlink py-2 font-medium">{l.label}</Link>)}
        </nav>
        <span className="ml-auto hidden sm:block"><BookButton className="min-h-11! whitespace-nowrap" /></span>
        <button type="button" onClick={() => { setOpen(!open); setServices(false); }} aria-expanded={open} aria-controls="menu" className="flex min-h-11 items-center gap-2.5 px-1 font-medium max-sm:ml-auto lg:hidden">
          {open ? "Close" : "Menu"}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="h-6 w-6"><path d="M4 8h16" className={`origin-center transition-transform duration-300 ${open ? "translate-y-1 rotate-45" : ""}`} /><path d="M4 16h16" className={`origin-center transition-transform duration-300 ${open ? "-translate-y-1 -rotate-45" : ""}`} /></svg>
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="menu-in absolute inset-x-0 top-full grid max-h-[calc(100dvh-4.5rem)] gap-1 overflow-y-auto border-t border-navy/15 bg-cream px-4 py-4 shadow-[0_24px_40px_rgb(7_26_49/0.18)] lg:hidden">
          <button type="button" aria-expanded={services} aria-controls="services-list" onClick={() => setServices(!services)} className="flex items-center justify-between py-3 text-lg font-medium">Services {arrow}</button>
          {services && <ul id="services-list" className="menu-in mb-2 grid sm:grid-cols-2">{list}<li><Link href="/services" onClick={shut} className="flex min-h-12 items-center px-3 font-medium underline underline-offset-4">See all services</Link></li></ul>}
          {LINKS.map(l => <Link key={l.href} href={l.href} onClick={shut} className="py-3 text-lg font-medium">{l.label}</Link>)}
          <span onClick={shut} className="mt-2 grid"><BookButton /></span>
        </nav>
      )}
    </header>
  );
}
