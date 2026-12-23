"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Brings every [data-rise] element in as it scrolls into view.
 * Only elements still below the screen are hidden first, so nothing flashes
 * and the page stays complete if this never runs.
 */
export default function Rise() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = [...document.querySelectorAll<HTMLElement>("[data-rise]")].filter(el => el.getBoundingClientRect().top > window.innerHeight);
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        // Also show anything jumped past, such as by a link to a lower section
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        e.target.setAttribute("data-rise", "in");
        io.unobserve(e.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    waiting.forEach(el => { el.setAttribute("data-rise", "wait"); io.observe(el); });
    return () => { io.disconnect(); waiting.forEach(el => el.setAttribute("data-rise", "in")); };
  }, [path]);
  return null;
}
