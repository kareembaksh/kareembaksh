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
    <header className="sticky top-0 z-50 bg-navy text-white">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={() => setOpen(false)} className="mr-auto flex items-center gap-3" aria-label="KB, home">
          <KbMark light />
          <span className="font-bold leading-tight">Ecommerce<br />consulting</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {LINKS.map(l => <Link key={l.href} href={l.href} className="navlink py-2 font-medium">{l.label}</Link>)}
        </nav>
        <span className="hidden sm:block"><BookButton className="min-h-11!">Book a consultation</BookButton></span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" className="min-h-11 px-1 font-semibold md:hidden">
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="grid gap-1 border-t border-white/20 px-4 py-4 md:hidden">
          {LINKS.map(l => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-lg font-medium">{l.label}</Link>)}
          <span onClick={() => setOpen(false)} className="mt-2 grid"><BookButton /></span>
        </nav>
      )}
    </header>
  );
}
