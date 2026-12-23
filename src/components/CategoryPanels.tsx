"use client";

import { useState } from "react";
import Link from "next/link";
import MediaCarousel from "./MediaCarousel";

export interface CategoryPanel { name: string; desc: string; media: string[] }

/** A row of tall panels: the one you point at opens up. Two columns on phones. */
export default function CategoryPanels({ panels }: { panels: CategoryPanel[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid grid-cols-2 gap-3 md:flex md:h-[440px]">
      {panels.map((p, i) => (
        <Link
          key={p.name}
          href={`/products?category=${encodeURIComponent(p.name)}`}
          onMouseEnter={() => setOpen(i)}
          onFocus={() => setOpen(i)}
          style={{ flexGrow: open === i ? 4.5 : 1 }}
          className="relative h-44 overflow-hidden rounded-xl bg-zinc-900 text-white md:h-full md:min-w-0 md:basis-0 md:transition-[flex-grow] md:duration-500 md:ease-out"
        >
          <MediaCarousel media={p.media} alt="" imgClassName="object-cover" sizes="(max-width: 768px) 50vw, 45vw" />
          <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className={`absolute bottom-0 left-0 z-20 p-4 transition-opacity duration-300 md:w-72 md:p-6 ${open === i ? "" : "md:opacity-0"}`}>
            <p className="text-lg font-bold leading-tight md:text-2xl">{p.name}</p>
            <p className="mt-1 text-sm">{p.desc}</p>
          </div>
          <p aria-hidden="true" className={`absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 rotate-180 whitespace-nowrap text-lg font-bold transition-opacity duration-300 [writing-mode:vertical-rl] md:block ${open === i ? "opacity-0" : ""}`}>{p.name}</p>
        </Link>
      ))}
    </div>
  );
}
