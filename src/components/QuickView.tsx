"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { flyToCart } from "@/lib/flyToCart";
import { isVideo, mediaOf } from "@/lib/media";
import { useCart } from "./CartProvider";

const QuickViewContext = createContext<(p: Product) => void>(() => {});
export const useQuickView = () => useContext(QuickViewContext);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  return (
    <QuickViewContext.Provider value={setProduct}>
      {children}
      {product && <QuickView key={product.id} product={product} onClose={() => setProduct(null)} />}
    </QuickViewContext.Provider>
  );
}

function QuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const [shown, setShown] = useState(0);
  const media = mediaOf(product);
  const src = media[shown];

  useEffect(() => {
    dialog.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  function add() {
    if (addToCart(product)) {
      flyToCart(photo.current);
      setTimeout(onClose, 600);
    } else {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      aria-label={product.name}
      className="quick m-auto max-h-[92dvh] w-[min(920px,calc(100vw-24px))] overflow-y-auto rounded-2xl bg-white p-0 text-zinc-900"
    >
      <div className="grid md:grid-cols-2">
        <div>
          <div ref={photo} className="relative aspect-square bg-zinc-100">
            {src && (isVideo(src)
              ? <video src={src} autoPlay loop muted playsInline className="h-full w-full object-cover" />
              : <Image key={src} src={src} alt={product.name} fill sizes="(max-width: 768px) 100vw, 460px" className="card-in object-cover" />)}
          </div>
          {media.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-3">
              {media.map((m, i) => (
                <button key={m} type="button" onClick={() => setShown(i)} aria-label={`Photo ${i + 1}`} aria-current={i === shown} className={`relative h-14 w-14 flex-none overflow-hidden rounded-md border-2 ${i === shown ? "border-rose-500" : "border-transparent"}`}>
                  {isVideo(m) ? <video src={m} muted className="h-full w-full object-cover" /> : <Image src={m} alt="" fill sizes="56px" className="object-cover" />}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <button type="button" onClick={onClose} className="-mr-2 -mt-2 min-h-11 self-end px-2 text-sm font-semibold underline underline-offset-4">Close</button>
          <h2 className="text-2xl font-bold leading-tight">{product.name}</h2>
          <p className="text-2xl font-bold">${product.price.toFixed(2)}</p>
          <p className="line-clamp-5 leading-relaxed text-zinc-600">{product.description}</p>
          <p className="text-sm text-zinc-600">Free shipping, 7–15 business days. 30-day returns.</p>
          <div className="mt-auto grid gap-3 pt-2">
            <button type="button" onClick={add} className="min-h-12 rounded-lg bg-rose-500 px-5 font-semibold text-white transition-colors hover:bg-rose-600">Add to cart</button>
            <Link href={`/products/${product.id}`} onClick={onClose} className="grid min-h-12 place-items-center rounded-lg border-2 border-zinc-900 px-5 font-semibold hover:bg-zinc-100">See full details</Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
