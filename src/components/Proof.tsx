import { RESULTS, REVIEWS } from "@/lib/proof";
import Letters from "./Letters";
import PlatformIcon from "./PlatformIcon";
import ResultSlides from "./ResultSlides";

const Label = ({ platform, service }: { platform: string; service: string }) => (
  <p className="flex items-center gap-2.5 font-medium"><PlatformIcon name={platform} className="h-7 w-7" />{platform}, {service}</p>
);

export default function Proof() {
  if (!RESULTS.length && !REVIEWS.length) return null;
  return (
    <section id="results" className="mx-auto grid max-w-7xl grid-cols-1 scroll-mt-20 gap-16 px-4 pb-16 sm:px-6 lg:gap-24 lg:px-8 lg:pb-28">
      {RESULTS.length > 0 && (
        <div>
          <h2 data-rise="" data-letters="" className="t2 text-center"><Letters>Real dashboards from client stores</Letters></h2>
          <ResultSlides />
          <p className="mx-auto mt-6 max-w-2xl text-center text-navy/80">We covered the store names. Sales on Temu are the “base price sales” and are not profit. Past sales don’t promise yours.</p>
        </div>
      )}
      {REVIEWS.length > 0 && (
        <div>
          <h2 data-rise="" data-letters="" className="t2 text-center"><Letters>What clients say</Letters></h2>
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
