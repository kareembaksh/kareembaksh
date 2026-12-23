"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";

/** Drag a budget, see the best-fitting products from each category under it. */
export default function BudgetPicker({ products }: { products: Product[] }) {
  const prices = products.map(p => p.price);
  const min = Math.ceil(Math.min(...prices) / 5) * 5;
  const max = Math.ceil(Math.max(...prices) / 5) * 5;
  const [budget, setBudget] = useState(Math.min(max, Math.max(min, 30)));

  const within = products.filter(p => p.price <= budget).sort((a, b) => b.price - a.price);
  // One per category first, so the four are not all the same kind of thing
  const seen = new Set<string>();
  const first = within.filter(p => !seen.has(p.category) && seen.add(p.category));
  const picks = [...first, ...within.filter(p => !first.includes(p))].slice(0, 4);

  return (
    <div>
      <div className="grid items-end gap-6 lg:grid-cols-2 lg:gap-16">
        <h2 className="display text-4xl sm:text-5xl">
          <label htmlFor="budget">What can you get for <output htmlFor="budget" className="inline-block min-w-[2.6ch] tabular-nums">${budget}</output>?</label>
        </h2>
        <div>
          <input
            id="budget"
            type="range"
            min={min}
            max={max}
            step={5}
            value={budget}
            onChange={e => setBudget(Number(e.target.value))}
            aria-valuetext={`$${budget}`}
            className="range"
            style={{ "--pct": `${((budget - min) / (max - min || 1)) * 100}%` } as CSSProperties}
          />
          <p className="flex justify-between text-zinc-600"><span>Drag to set your budget</span><Link href={`/products?max=${budget}`} className="font-semibold text-zinc-900 underline underline-offset-4">See all {within.length}</Link></p>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
        {picks.map(p => <div key={p.id} className="card-in"><ProductCard product={p} /></div>)}
      </div>
    </div>
  );
}
