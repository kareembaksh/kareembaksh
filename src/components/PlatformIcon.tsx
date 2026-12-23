const FILES: Record<string, string> = { Amazon: "amazon", eBay: "ebay", Temu: "temu", Walmart: "walmart", Etsy: "etsy", Shopify: "shopify", "TikTok Shop": "tiktok" };

/** The platform's own icon. Its name always stands next to it, so the picture is decorative. */
export default function PlatformIcon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/platforms/${FILES[name]}.svg`} alt="" width={24} height={24} className={`flex-none ${name === "eBay" ? "scale-130" : ""} ${className}`} />;
}
