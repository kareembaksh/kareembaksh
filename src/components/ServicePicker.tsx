"use client";

import { useState } from "react";
import Link from "next/link";
import { SERVICES } from "@/lib/site";
import Scene from "./Scene";
import ServiceIcon from "./ServiceIcon";

/** Pick a service on the left and its picture plays on the right. */
export default function ServicePicker() {
  const [open, setOpen] = useState(0);
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-20">
      <h2 className="serif max-w-md text-4xl sm:text-5xl lg:col-span-2">Help with every part of selling online</h2>
      <div>
        <ul className="border-t border-navy/15">
          {SERVICES.map((s, i) => (
            <li key={s.id} className="border-b border-navy/15">
              <button type="button" aria-expanded={open === i} aria-controls={`pick-${s.id}`} onClick={() => setOpen(i)} className={`flex min-h-16 w-full items-center gap-3 text-left text-xl font-medium transition-colors ${open === i ? "" : "text-navy/65 hover:text-navy"}`}>
                <ServiceIcon id={s.id} />{s.name}
              </button>
              <div id={`pick-${s.id}`} className={`grid transition-[grid-template-rows] duration-300 ${open === i ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <p className="max-w-lg pb-3 pl-9 text-lg text-navy/80">{s.work}</p>
                  <div className="sky sky-soft mb-4 h-[400px] rounded-[2rem] lg:hidden"><Scene id={s.id} on={i === open} /></div>
                  <Link href={`/services#${s.id}`} className="mb-5 inline-block lg:ml-9 py-1 font-medium underline underline-offset-4">More on {s.name.toLowerCase()}</Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="sky sky-soft hidden h-[600px] rounded-[2rem] lg:sticky! lg:top-24 lg:block">
        {SERVICES.map((s, i) => (
          <div key={s.id} aria-hidden={i !== open} className={`absolute inset-0 transition duration-500 ${i === open ? "" : "invisible scale-95 opacity-0"}`}><Scene id={s.id} on={i === open} /></div>
        ))}
      </div>
    </div>
  );
}
