"use client";

import { useState } from "react";

const FIELDS = [
  { id: "price", label: "Selling price" },
  { id: "cost", label: "Product cost" },
  { id: "fees", label: "Platform fees" },
  { id: "ship", label: "Packing and shipping" },
] as const;

export default function AdCalculator({ className = "my-8" }: { className?: string }) {
  const [v, setV] = useState<Record<string, string>>({ price: "25", cost: "6", fees: "4", ship: "5" });
  const n = (k: string) => Math.max(0, parseFloat(v[k].replace(",", ".")) || 0);
  const left = n("price") - n("cost") - n("fees") - n("ship");
  const share = n("price") ? (left / n("price")) * 100 : 0;
  return (
    <div className={`rounded-3xl bg-[#e6f4ec] p-5 sm:p-7 ${className}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map(f => (
          <label key={f.id} className="block text-base font-medium">{f.label}, in dollars
            <input inputMode="decimal" value={v[f.id]} onChange={e => setV({ ...v, [f.id]: e.target.value })} className="mt-1.5 min-h-12 w-full rounded-xl border border-navy/50 bg-white px-3 text-lg" />
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-5 text-lg">
        {left > 0
          ? <>You break even at <b className="font-medium">${left.toFixed(2)} in ads per order</b>, an ACOS of <b className="font-medium">{share.toFixed(0)}%</b>. Spend less than that to make a profit.</>
          : <>This product <b className="font-medium">loses money before any ads</b>. Look at the price or the costs first.</>}
      </p>
    </div>
  );
}
