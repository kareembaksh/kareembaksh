"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Letters from "./Letters";
import ServiceIcon from "./ServiceIcon";

/** One example order of $25: [cost, before, after] */
const PRICE = 25;
const ORDER = [["Product", 6, 6], ["Platform fees", 4, 4], ["Packing and shipping", 5, 4.5], ["Ads", 8, 6]] as const;

const LEAKS = [
  { id: "ads", title: "Ads that don’t sell", text: "We block the searches that only cost money and set bids around your margin." },
  { id: "listings", title: "Prices that ignore the fees", text: "We work out every fee before we set a price, on each platform." },
  { id: "stock", title: "Stock that sits or runs out", text: "We plan reorders, so you don’t pay to store slow products or lose sales on fast ones." },
  { id: "account", title: "Returns and penalties", text: "We correct the pages that bring returns, and watch the scores platforms charge or limit you for." },
];

export default function ProfitLeaks() {
  const root = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState(false);
  // Shows "before" first, then plays the change once
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { t = setTimeout(() => setFixed(true), 1800); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(root.current!);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);

  const at = fixed ? 2 : 1;
  const left = PRICE - ORDER.reduce((sum, o) => sum + o[at], 0);

  return (
    <section id="profit" className="scroll-mt-18 bg-paper py-16 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 data-rise="" data-letters="" className="t2 mx-auto max-w-3xl text-center"><Letters>Where does your profit go?</Letters></h2>
        <p data-rise="" className="mx-auto mt-5 max-w-xl text-center text-lg text-navy/80">Small costs on every order decide what you keep. We go after these first, because more sales at a bad margin only make more work.</p>
        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-2 lg:gap-14">
          <div ref={root} data-rise="" className="self-start rounded-3xl bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="t4">An example order of ${PRICE}</h3>
              <div role="group" aria-label="Show the order" className="flex rounded-xl bg-paper p-1">
                {["Before", "After"].map((b, n) => <button key={b} type="button" aria-pressed={fixed === !!n} onClick={() => setFixed(!!n)} className={`min-h-10 rounded-lg px-4 font-medium transition-colors ${fixed === !!n ? "bg-navy text-white" : "hover:bg-[#e6f4ec]"}`}>{b}</button>)}
              </div>
            </div>
            <dl className="mt-6 grid gap-4">
              {ORDER.map(o => <Row key={o[0]} label={o[0]} value={o[at]} color={o[2] < o[1] && !fixed ? "bg-coral" : "bg-[#8fa3b3]"} />)}
              <div className="border-t border-navy/15 pt-4"><Row label="You keep" value={left} color="bg-brand" strong /></div>
            </dl>
            <p className="mt-5 text-lg">{fixed ? "Lower ad and shipping costs lift the margin" : "Most of the order is gone before you are paid. The margin is"} {fixed && "to "}<b className="font-medium text-profit">{Math.round((left / PRICE) * 100)}%</b>.</p>
          </div>
          <ul className="grid content-center gap-7">
            {LEAKS.map(l => (
              <li key={l.id} data-rise="" className="flex gap-5">
                <span className="grid h-14 w-14 flex-none place-items-center rounded-2xl bg-white text-profit"><ServiceIcon id={l.id} className="h-7 w-7" /></span>
                <div>
                  <h3 className="t4"><Link href={`/services#${l.id}`} className="underline-offset-4 hover:underline">{l.title}</Link></h3>
                  <p className="mt-1.5 text-lg text-navy/80">{l.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Row({ label, value, color, strong }: { label: string; value: number; color: string; strong?: boolean }) {
  return (
    <div className={strong ? "text-xl font-medium" : ""}>
      <div className="flex justify-between"><dt>{label}</dt><dd className={`tabular-nums ${strong ? "text-profit" : ""}`}>${value.toFixed(2)}</dd></div>
      <div aria-hidden="true" className="mt-1.5 h-4 rounded bg-paper"><div className={`h-full rounded transition-all duration-1000 ${color}`} style={{ width: `${(value / 8) * 100}%` }} /></div>
    </div>
  );
}
