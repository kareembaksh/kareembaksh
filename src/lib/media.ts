import type { Product } from "./types";

export const isVideo = (url: string) => /\.(mp4|webm|ogg)$/i.test(url) || url.startsWith("data:video");

/** Every photo or video of a product, main one first, without repeats */
export const mediaOf = (p: Product) => [...new Set([p.image, ...(p.images ?? [])].filter(Boolean))];
