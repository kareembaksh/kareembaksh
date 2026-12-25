import Image from "next/image";
import { RESULTS, REVIEWS } from "@/lib/proof";
import Letters from "./Letters";
import PlatformIcon from "./PlatformIcon";

const Label = ({ platform, service }: { platform: string; service: string }) => (
  <p className="flex items-center gap-2.5 font-medium"><PlatformIcon name={platform} className="h-7 w-7" />{platform}, {service}</p>
);

export default function Proof() {
  if (!RESULTS.length && !REVIEWS.length) return null;
  return (
    <section id="results" className="mx-auto grid max-w-7xl scroll-mt-20 gap-16 px-4 pb-16 sm:px-6 lg:gap-24 lg:px-8 lg:pb-28">
      {RESULTS.length > 0 && (
        <div>
          <h2 data-rise="" data-letters="" className="display text-center text-4xl sm:text-6xl"><Letters>Results from client stores</Letters></h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-2 lg:mt-14">
            {RESULTS.map(r => (
              <li key={r.image} data-rise="">
                <div className="sky sky-soft rounded-[2rem] p-4 sm:p-8"><Image src={r.image} width={r.width} height={r.height} alt={`${r.platform} dashboard: ${r.headline}, ${r.period}`} className="w-full rounded-xl" /></div>
                <h3 className="mb-2 mt-5 text-2xl font-medium">{r.headline}</h3>
                <p className="mb-3 text-lg text-navy/80">{r.period}</p>
                <Label {...r} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {REVIEWS.length > 0 && (
        <div>
          <h2 data-rise="" data-letters="" className="serif text-4xl sm:text-5xl"><Letters>What clients say</Letters></h2>
          <ul className="mt-10 columns-1 gap-4 md:columns-2 lg:columns-3">
            {REVIEWS.map(r => (
              <li key={r.name + r.service} data-rise="" className="mb-4 break-inside-avoid rounded-3xl bg-paper p-6">
                <Label {...r} />
                <blockquote className="mt-4 text-lg">{r.quote}</blockquote>
                <p className="mt-5 font-medium">{r.name}</p>
                {r.business && <p className="text-navy/75">{r.business}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
