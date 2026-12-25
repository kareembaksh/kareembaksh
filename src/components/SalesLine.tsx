const TOP = 10000;
const STEPS = [10000, 5000, 0];
/** Days since October 1 */
const DATES = [{ day: 0, text: "Oct 1" }, { day: 31, text: "Nov 1" }, { day: 61, text: "Dec 1" }];

/** Sales per day. Every store uses the same scale, so the charts can be compared. */
export default function SalesLine({ daily, label }: { daily: number[]; label: string }) {
  const last = daily.length - 1;
  const line = daily.map((v, i) => `${((i / last) * 100).toFixed(2)} ${(100 - (v / TOP) * 100).toFixed(2)}`).join("L");
  return (
    <figure role="img" aria-label={label} className="mt-7">
      <p aria-hidden="true" className="mb-3 text-sm text-navy/80">Sales per day</p>
      <div aria-hidden="true" className="relative ml-16 h-44 sm:h-52">
        {STEPS.map(s => (
          <div key={s} className={`absolute inset-x-0 border-t ${s ? "border-navy/10" : "border-navy/40"}`} style={{ top: `${100 - (s / TOP) * 100}%` }}>
            <span className="absolute right-full -translate-y-1/2 pr-2 text-sm tabular-nums text-navy/80">${s.toLocaleString("en-US")}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sales-line absolute inset-0 h-full w-full overflow-visible">
          <path d={`M0 100L${line}L100 100Z`} fill="#2c6fc0" fillOpacity="0.12" />
          <path d={`M${line}`} fill="none" stroke="#2c6fc0" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div aria-hidden="true" className="relative ml-16 mt-2 h-5 text-sm text-navy/80">
        {DATES.map(d => <span key={d.text} className={`absolute whitespace-nowrap ${d.day > 60 ? "max-sm:hidden" : ""}`} style={{ left: `${(d.day / last) * 100}%` }}>{d.text}</span>)}
        <span className="absolute right-0">Dec 25</span>
      </div>
    </figure>
  );
}
