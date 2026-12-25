"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

const WIDGET = "https://assets.calendly.com/assets/external/widget";

declare global {
  interface Window { Calendly?: { initPopupWidget(options: { url: string }): void } }
}

/** Calendly's files load on the first press, so the page itself stays fast */
function loadCalendly() {
  if (window.Calendly) return Promise.resolve();
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = `${WIDGET}.css`;
  document.head.append(css);
  return new Promise<void>((done, fail) => {
    const js = document.createElement("script");
    js.src = `${WIDGET}.js`;
    js.onload = () => done();
    js.onerror = fail;
    document.head.append(js);
  });
}

/** The floating button that opens the calendar. It waits until the first screen, which has its own button, is behind you,
 * and steps aside while the booking section is on screen. */
export default function CallBadge() {
  const path = usePathname();
  const [covered, setCovered] = useState(true);

  useEffect(() => {
    const book = document.getElementById("book");
    const check = () => {
      const past = window.scrollY > window.innerHeight * 0.9;
      const box = book?.getBoundingClientRect();
      setCovered(!past || (!!box && box.top < window.innerHeight && box.bottom > 0));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [path]);

  async function open(e: React.MouseEvent) {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    try {
      await loadCalendly();
      window.Calendly!.initPopupWidget({ url: SITE.calendly });
    } catch {
      window.location.href = SITE.calendly;
    }
  }

  return (
    <a href={SITE.calendly} onClick={open} inert={covered} className={`fixed inset-x-4 bottom-4 z-40 flex min-h-13 items-center justify-center gap-2.5 rounded-xl bg-[#0069ff] px-5 font-medium text-white shadow-[0_10px_30px_rgb(7_26_49/0.35)] transition duration-300 hover:bg-navy sm:inset-x-auto sm:bottom-6 sm:right-6 ${covered ? "translate-y-28 opacity-0" : ""}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6"><path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4" /></svg>
      Free consultation call
    </a>
  );
}
