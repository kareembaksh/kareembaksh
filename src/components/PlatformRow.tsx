import { PLATFORMS } from "@/lib/site";
import PlatformIcon from "./PlatformIcon";

/** Each platform's own colours, dark enough to read on the light band */
const COLORS: Record<string, string> = {
  Amazon: "#232f3e 30%, #f08804",
  eBay: "#e53238 15%, #0064d2 45%, #e59a00 70%, #7aa80f 95%",
  Temu: "#fb7701, #e03e00",
  Walmart: "#0053e2 55%, #ffb000",
  Etsy: "#f1641e, #c93c06",
  Shopify: "#7fae35, #3f7a2a",
  "TikTok Shop": "#fe2c55, #111 40%, #111 60%, #0fb5b0",
};

/** The moving row of platforms. Two identical halves, so the loop has no seam. */
export default function PlatformRow({ className = "" }: { className?: string }) {
  return (
    <div className={`platform-band overflow-hidden border-b border-navy/10 py-6 lg:py-8 ${className}`}>
      <p className="sr-only">Platforms: {PLATFORMS.join(", ")}</p>
      <div aria-hidden="true" className="drift display flex w-max text-2xl lg:text-4xl">
        {[0, 1].map(k => (
          <div key={k} className="flex flex-none">
            {PLATFORMS.map(p => (
              <span key={p} className="flex items-center gap-3 px-4 lg:gap-4 lg:px-7">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white lg:h-16 lg:w-16 lg:rounded-2xl"><PlatformIcon name={p} className="h-8 w-8 lg:h-11 lg:w-11" /></span>
                <span className="platform-name" style={{ backgroundImage: `linear-gradient(90deg, ${COLORS[p]})` }}>{p}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
