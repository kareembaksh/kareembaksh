"use client";

import { useState, useEffect, Suspense, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { useSearchParams, useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

/**
 * Lets products glide to their new places when the list changes, where the browser supports it.
 * For taps only: the update runs a moment later, which would drop characters in a text field.
 */
function change(update: () => void) {
  if (!document.startViewTransition) return update();
  // A quick second tap skips the first animation, which rejects "ready"; the update still happens
  document.startViewTransition(() => flushSync(update)).ready.catch(() => {});
}

interface ProductsContentProps {
  initialProducts: Product[];
  allCategories: string[];
}

function ProductsContent({ initialProducts, allCategories }: ProductsContentProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") || "All";
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sort, setSort]     = useState("default");
  const [search, setSearch] = useState("");

  const prices  = initialProducts.map(p => p.price);
  const floor   = Math.ceil(Math.min(...prices, 5) / 5) * 5;
  const ceiling = Math.ceil(Math.max(...prices, 5) / 5) * 5;
  const [limit, setLimit] = useState(Number(searchParams.get("max")) || Infinity);
  const maxPrice = Math.max(floor, Math.min(limit, ceiling));

  useEffect(() => {
    setActiveCategory(searchParams.get("category") || "All");
  }, [searchParams]);

  const handleCategoryChange = (cat: string) => {
    change(() => setActiveCategory(cat));
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All") params.delete("category");
    else params.set("category", cat);
    const newUrl = params.toString() ? `/products?${params.toString()}` : "/products";
    router.replace(newUrl, { scroll: false });
  };

  const clearAll = () => {
    setSearch("");
    setLimit(Infinity);
    handleCategoryChange("All");
  };

  const allCats = ["All", ...allCategories];

  const filtered = initialProducts.filter((p) => {
    const matchCat    = activeCategory === "All" || p.category === activeCategory;
    const matchSearch = !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch && p.price <= maxPrice;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc")  return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating")     return b.rating - a.rating;
    const aOrder = a.sortOrder ?? 999999;
    const bOrder = b.sortOrder ?? 999999;
    if (aOrder !== bOrder) return aOrder - bOrder;
    if (a.id > 1000 && b.id > 1000) return b.id - a.id;
    return 0;
  });

  return (
    <>
      <div className="on-colour bg-rose-500 py-10 text-white lg:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 key={activeCategory} className="display text-4xl sm:text-5xl"><span className="line"><span>{activeCategory === "All" ? "All products" : activeCategory}</span></span></h1>
          <div className="mt-6 grid gap-6 md:grid-cols-2 md:items-center md:gap-12">
            <input
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name or type"
              aria-label="Search products"
              className="min-h-13 w-full rounded-lg bg-white px-4 text-base text-zinc-900 placeholder-zinc-500"
            />
            <label className="block font-semibold">
              Up to ${maxPrice}
              <input
                type="range"
                min={floor}
                max={ceiling}
                step={5}
                value={maxPrice}
                onChange={e => setLimit(Number(e.target.value))}
                className="range"
                style={{ "--pct": `${((maxPrice - floor) / (ceiling - floor || 1)) * 100}%`, "--fill": "#fff", "--track": "#8f0e2d" } as CSSProperties}
              />
            </label>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-30 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {allCats.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              aria-pressed={activeCategory === cat}
              className={`min-h-11 flex-none rounded-lg px-4 text-sm font-semibold transition-colors ${
                activeCategory === cat ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p role="status" className="font-semibold">{sorted.length} {sorted.length === 1 ? "product" : "products"}</p>
          <select
            value={sort}
            onChange={(e) => change(() => setSort(e.target.value))}
            aria-label="Sort products"
            className="min-h-11 rounded-lg border-2 border-zinc-300 bg-white px-3 text-base"
          >
            <option value="default">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Highest rated</option>
          </select>
        </div>

        {sorted.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-xl font-bold">Nothing matches those filters</p>
            <button type="button" onClick={clearAll} className="mt-4 min-h-12 rounded-lg bg-rose-500 px-6 font-semibold text-white hover:bg-rose-600">Show all products</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {sorted.map((product) => (
              <div key={product.id} style={{ viewTransitionName: `product-${product.id}` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default function ProductsClientShell({ initialProducts, allCategories }: ProductsContentProps) {
  return (
    <Suspense fallback={<div className="py-24 text-center text-zinc-400">Loading products...</div>}>
      <ProductsContent initialProducts={initialProducts} allCategories={allCategories} />
    </Suspense>
  );
}
