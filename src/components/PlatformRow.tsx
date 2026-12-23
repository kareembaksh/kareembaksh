import { PLATFORMS } from "@/lib/site";
import PlatformIcon from "./PlatformIcon";

/** Each platform's own colours, dark enough to read on white */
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
    <div className={`overflow-hidden ${className}`}>
      <p className="sr-only">Platforms: {PLATFORMS.join(", ")}</p>
      <div aria-hidden="true" className="drift display flex w-max text-2xl lg:text-4xl">
        {[0, 1].map(k => (
          <div key={k} className="flex flex-none">
            {PLATFORMS.map(p => (
              <span key={p} className="mr-3 flex items-center gap-2 rounded-2xl bg-white py-1.5 pl-2 pr-5 lg:mr-5 lg:gap-3 lg:rounded-3xl lg:py-2 lg:pl-3 lg:pr-7">
                <span className="grid h-11 w-11 place-items-center lg:h-14 lg:w-14"><PlatformIcon name={p} className="h-8 w-8 lg:h-11 lg:w-11" /></span>
                <span className="platform-name" style={{ backgroundImage: `linear-gradient(90deg, ${COLORS[p]})` }}>{p}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
