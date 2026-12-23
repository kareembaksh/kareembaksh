import { PLATFORMS } from "@/lib/site";
import PlatformIcon from "./PlatformIcon";

/** The moving row of platforms. Two identical halves, so the loop has no seam. */
export default function PlatformRow({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <p className="sr-only">Platforms: {PLATFORMS.join(", ")}</p>
      <div aria-hidden="true" className="drift display flex w-max text-2xl text-navy lg:text-4xl">
        {[0, 1].map(k => (
          <div key={k} className="flex flex-none">
            {PLATFORMS.map(p => (
              <span key={p} className="flex items-center gap-3 px-4 lg:gap-4 lg:px-7">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-white lg:h-16 lg:w-16 lg:rounded-2xl"><PlatformIcon name={p} className="h-8 w-8 lg:h-11 lg:w-11" /></span>
                {p}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
