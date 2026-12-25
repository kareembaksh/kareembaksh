import { RESULTS, RESULTS_PERIOD, REVIEWS } from "@/lib/proof";
import Letters from "./Letters";
import PlatformIcon from "./PlatformIcon";
import SalesLine from "./SalesLine";

const count = (n: number) => n.toLocaleString("en-US");

const Label = ({ platform, service }: { platform: string; service: string }) => (
  <p className="flex items-center gap-2.5 font-medium"><PlatformIcon name={platform} className="h-7 w-7" />{platform}, {service}</p>
);

export default function Proof() {
  if (!RESULTS.length && !REVIEWS.length) return null;
  return (
    <section id="results" className="mx-auto grid max-w-7xl scroll-mt-20 gap-16 px-4 pb-16 sm:px-6 lg:gap-24 lg:px-8 lg:pb-28">
      {RESULTS.length > 0 && (
        <div>
          <h2 data-rise="" data-letters="" className="t2 text-center"><Letters>A glimpse of two client stores</Letters></h2>
          <p data-rise="" className="mt-5 text-center text-lg text-navy/80">{RESULTS_PERIOD}</p>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14 lg:gap-6">
            {RESULTS.map(r => (
              <li key={r.store} data-rise="" className="sky sky-soft rounded-[2rem] p-3 sm:p-6">
                <div className="rounded-3xl bg-white p-5 sm:p-7">
                  <h3 className="flex items-center gap-2.5 font-medium"><PlatformIcon name={r.platform} className="h-7 w-7" />{r.store}</h3>
                  <p className="t2 mt-5">${count(r.sales)}</p>
                  <p className="mt-1 text-lg text-navy/80">in sales</p>
                  <SalesLine daily={r.daily} label={`Daily sales of ${r.store}, ${RESULTS_PERIOD}`} />
                  <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-navy/15 pt-5">
                    <div className="flex flex-col-reverse"><dt className="text-navy/80">Orders</dt><dd className="t4">{count(r.orders)}</dd></div>
                    <div className="flex flex-col-reverse"><dt className="text-navy/80">Buyers</dt><dd className="t4">{count(r.buyers)}</dd></div>
                  </dl>
                </div>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-6 max-w-2xl text-center text-navy/80">Sales are Temu’s “base price sales” and are not profit. We redrew the charts from each store’s own Temu dashboard and left out the store names. Past sales don’t promise yours.</p>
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
