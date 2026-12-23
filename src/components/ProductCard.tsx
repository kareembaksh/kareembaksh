"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { flyToCart } from "@/lib/flyToCart";
import { isVideo, mediaOf } from "@/lib/media";
import { useCart } from "./CartProvider";
import { useQuickView } from "./QuickView";
import Rating from "./Rating";

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const openQuickView = useQuickView();
  const photo = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [hovered, setHovered] = useState(false); // extra photos load on first hover only
  const [added, setAdded] = useState(false);

  const media = mediaOf(product).slice(0, 6);

  // Sweep the mouse across the photo to flick through the others
  function scrub(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || media.length < 2) return;
    const r = e.currentTarget.getBoundingClientRect();
    setHovered(true);
    setShown(Math.max(0, Math.min(media.length - 1, Math.floor(((e.clientX - r.left) / r.width) * media.length))));
  }

  function add() {
    if (!addToCart(product)) return;
    flyToCart(photo.current);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="group flex h-full flex-col">
      <div ref={photo} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-zinc-100">
        <Link href={`/products/${product.id}`} aria-label={product.name} tabIndex={-1} onPointerMove={scrub} onPointerLeave={() => setShown(0)} className="absolute inset-0">
          {(hovered ? media : media.slice(0, 1)).map((src, i) => {
            const cls = `absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${i === shown ? "opacity-100" : "opacity-0"}`;
            return isVideo(src)
              ? <video key={src} src={src} autoPlay loop muted playsInline className={cls} />
              : <Image key={src} src={src} alt="" fill sizes="(max-width: 1024px) 50vw, 25vw" className={cls} />;
          })}
        </Link>
        {product.badge && (
          <span className={`pointer-events-none absolute left-3 top-3 rounded-md px-2.5 py-1 text-sm font-semibold text-white ${product.badge === "Sale" ? "bg-rose-500" : "bg-zinc-900"}`}>
            {product.badge}
          </span>
        )}
        {media.length > 1 && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            {media.map((src, i) => <i key={src} className={`h-1 flex-1 rounded-full ${i === shown ? "bg-white" : "bg-white/45"}`} />)}
          </div>
        )}
        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`Quick look at ${product.name}`}
          className="absolute bottom-3 right-3 min-h-11 rounded-lg bg-white px-3.5 text-sm font-semibold text-zinc-900 shadow-md transition duration-200 hover:bg-zinc-900 hover:text-white focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100"
        >
          Quick look
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="line-clamp-2 text-base font-medium leading-snug text-zinc-900">
          <Link href={`/products/${product.id}`} className="hover:underline underline-offset-4">{product.name}</Link>
        </h3>
        <Rating rating={product.rating} reviews={product.reviews} />
        <p className="mt-1 mb-3 flex items-baseline gap-2">
          <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
          {product.originalPrice && <s className="text-sm text-zinc-500">${product.originalPrice.toFixed(2)}</s>}
        </p>
        <button
          type="button"
          onClick={add}
          className={`mt-auto min-h-11 w-full rounded-lg border-2 px-3 text-sm font-semibold transition-colors ${
            added ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-900 text-zinc-900 hover:border-rose-500 hover:bg-rose-500 hover:text-white"
          }`}
        >
          {added ? "Added to cart" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
