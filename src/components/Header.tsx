"use client";

import { useState } from "react";
import Link from "next/link";
import BookButton from "./BookButton";
import KbMark from "./KbMark";

const LINKS = [
  { label: "Services", href: "/services" },
  { label: "The 30 minutes", href: "/#consultation" },
  { label: "Questions", href: "/#questions" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 bg-cream/95 text-navy backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-3" aria-label="KB, home">
          <KbMark />
          <span className="display text-2xl">Consulting</span>
        </Link>
        <nav aria-label="Main" className="mr-auto hidden items-center gap-7 lg:flex">
          {LINKS.map(l => <Link key={l.href} href={l.href} className="navlink py-2 font-medium">{l.label}</Link>)}
        </nav>
        <span className="ml-auto hidden sm:block"><BookButton className="min-h-11!">Book a consultation</BookButton></span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" className="min-h-11 px-1 font-medium max-sm:ml-auto lg:hidden">
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="grid gap-1 border-t border-navy/15 px-4 py-4 lg:hidden">
          {LINKS.map(l => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg font-medium">{l.label}</Link>)}
          <span onClick={() => setOpen(false)} className="mt-2 grid"><BookButton /></span>
        </nav>
      )}
    </header>
  );
}
