"use client";

import { useEffect, useState } from "react";

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** Sales and margin in, monthly profit out: today, at the margin goal, and at the goal with twice the sales. */
export default function ProfitPlanner() {
  const [sales, setSales] = useState(20000);
  const [now, setNow] = useState(8);
  const [goal, setGoal] = useState(18);
  // The bars start flat, then grow
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 500); return () => clearTimeout(t); }, []);

  const bars = [
    { label: "Today", note: `${now}% margin`, value: (sales * now) / 100, color: "bg-[#8fa3b3]" },
    { label: "Margin goal", note: `${goal}% margin`, value: (sales * goal) / 100, color: "bg-brand" },
    { label: "Goal, sales doubled", note: `${goal}% margin`, value: (sales * goal) / 50, color: "bg-profit" },
  ];
  const top = bars[2].value;

  return (
    <div className="rounded-3xl bg-white p-5 text-navy shadow-[0_24px_60px_rgb(11_34_57/0.16)] ring-1 ring-navy/10 sm:p-7">
      <h2 className="t4">Your profit per month</h2>
      <div className="mt-4 grid h-52 grid-cols-3 items-end gap-3 border-b border-navy/20 sm:h-60 sm:gap-5" aria-live="polite">
        {bars.map((b, n) => (
          <div key={b.label} className="flex h-full flex-col justify-end text-center">
            <p className={`display mb-1.5 text-xl sm:text-3xl ${n ? "text-profit" : ""}`}><span className="sr-only">{b.label}: </span>{money(b.value)}</p>
            <div className="min-h-1" style={{ height: `${(b.value / top) * 80}%` }}>
              <div className={`plan-bar h-full rounded-t-lg ${b.color} ${on ? "on" : ""}`} style={{ "--n": n } as React.CSSProperties} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-3 text-center text-sm leading-snug sm:gap-5 sm:text-base">
        {bars.map(b => <p key={b.label}><span className="font-medium">{b.label}</span><br /><span className="text-navy/75">{b.note}</span></p>)}
      </div>
      <div className="mt-5 grid gap-3 border-t border-navy/15 pt-4">
        <Slide label="Sales per month" text={money(sales)} min={1000} max={200000} step={1000} value={sales} set={setSales} />
        <div className="grid grid-cols-2 gap-5">
          <Slide label="Margin today" text={`${now}%`} min={1} max={40} step={1} value={now} set={v => { setNow(v); if (goal < v) setGoal(v); }} />
          <Slide label="Margin goal" text={`${goal}%`} min={1} max={40} step={1} value={goal} set={v => { setGoal(v); if (now > v) setNow(v); }} />
        </div>
      </div>
      <p className="mt-3 text-sm text-navy/75">An example. Move the sliders to your own numbers.</p>
    </div>
  );
}

function Slide({ label, text, value, set, ...range }: { label: string; text: string; value: number; set: (v: number) => void; min: number; max: number; step: number }) {
  return (
    <label className="block">
      <span className="flex justify-between gap-2"><span>{label}</span><b className="font-medium">{text}</b></span>
      <input type="range" {...range} value={value} aria-valuetext={text} onChange={e => set(+e.target.value)} className="block h-8 w-full cursor-pointer accent-profit" />
    </label>
  );
}
