import Mug from "./Mug";
import PlatformIcon from "./PlatformIcon";

const card = "rounded-2xl bg-white p-4 text-navy shadow-[0_18px_44px_rgb(7_26_49/0.2)]";
const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 flex-none"><circle cx="12" cy="12" r="12" fill="#2c6fc0" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#fff" strokeWidth="2.4" /></svg>;

function Manage() {
  const jobs = [["Amazon", "Stock checked"], ["eBay", "Prices updated"], ["Etsy", "Buyer question answered"], ["Shopify", "New product added"]];
  return (
    <div className={`${card} w-full max-w-md`}>
      <p className="mb-2 font-medium">Today in your stores</p>
      {jobs.map(([p, job], n) => (
        <div key={p} className="s-side flex items-center gap-3 border-t border-navy/10 py-3.5" style={{ "--d": `${0.2 + n * 0.3}s` } as React.CSSProperties}>
          <PlatformIcon name={p} className="h-7 w-7" /><span className="flex-1">{job}</span>
          <span className="s-pop" style={{ "--d": `${0.55 + n * 0.3}s` } as React.CSSProperties}><Tick /></span>
        </div>
      ))}
    </div>
  );
}

function Brand() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
      {["Amazon", "Walmart", "TikTok Shop", "Shopify"].map((p, n) => (
        <div key={p} className={`${card} s-drop p-3!`} style={{ "--d": `${0.1 + n * 0.18}s` } as React.CSSProperties}>
          <div className="flex items-center gap-2 text-sm"><PlatformIcon name={p} />{p}</div>
          <div className="relative mt-2 grid aspect-[3/2] place-items-center overflow-hidden rounded-lg bg-zinc-200">
            <span className="s-wipe absolute inset-0 bg-[#ffe3db]" />
            <Mug className="relative w-3/5" />
          </div>
          <p className="s-late mt-2 text-center font-medium">Your brand</p>
        </div>
      ))}
    </div>
  );
}

function Listings() {
  return (
    <div className={`${card} w-full max-w-sm`}>
      <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-[#e4effc]"><Mug className="s-zoom w-3/5" /></div>
      <p className="s-strike relative mt-4 w-fit text-zinc-600">Premium Mug Best Gift!!</p>
      <p className="s-wipe mt-1 text-xl font-medium">Enamel camping mug, 12 oz, steel</p>
    </div>
  );
}

function Ads() {
  const rows = [["camping mug", 24, 86], ["enamel mug", 18, 62], ["glass mug", 88, 4], ["free mug", 64, 4]] as const;
  return (
    <div className={`${card} w-full max-w-md`}>
      <p className="mb-3 font-medium">Where the ad budget goes</p>
      {rows.map(([term, from, to]) => (
        <div key={term} className="py-2">
          <p className={to < 10 ? "s-cut w-fit relative" : ""}>{term}</p>
          <div className="mt-1 h-6 overflow-hidden rounded bg-zinc-100">
            <div className={`s-bar h-full rounded ${to < 10 ? "bg-coral" : "bg-brand"}`} style={{ "--from": `${from}%`, "--to": `${to}%` } as React.CSSProperties} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Business() {
  const steps = ["Company registered", "Tax number received", "Business bank account open", "Seller account ready"];
  return (
    <div className={`${card} w-full max-w-md`}>
      <p className="mb-4 font-medium">From idea to open for business</p>
      <ol className="relative grid gap-6">
        <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-0.5 bg-navy/15" />
        {steps.map((s, n) => (
          <li key={s} className="relative flex items-center gap-4">
            <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-[#e4effc]"><span className="s-pop" style={{ "--d": `${0.3 + n * 0.35}s` } as React.CSSProperties}><Tick /></span></span>
            <span className="s-side" style={{ "--d": `${0.2 + n * 0.35}s` } as React.CSSProperties}>{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Wholesale() {
  return (
    <div className={`${card} w-full max-w-sm`}>
      <p className="font-medium">Application to resell a brand</p>
      <ul className="mt-3">
        {["Supplier invoice", "Company papers", "Letter from the brand"].map((t, n) => (
          <li key={t} className="s-side flex items-center gap-3 border-t border-navy/10 py-3.5" style={{ "--d": `${0.2 + n * 0.3}s` } as React.CSSProperties}><Tick />{t}</li>
        ))}
      </ul>
      <p className="s-late mt-2 rounded-xl bg-navy p-3.5 text-center font-medium text-white">Ready to submit</p>
    </div>
  );
}

function Setup() {
  return (
    <div className={`${card} w-full max-w-sm overflow-hidden p-0!`}>
      <div className="s-drop flex items-center justify-between bg-navy px-4 py-3 text-white" style={{ "--d": "0s" } as React.CSSProperties}><b>Your store</b><span className="text-sm">Cart 0</span></div>
      <div className="s-drop m-4 grid h-28 place-items-center rounded-lg bg-brand text-lg font-medium" style={{ "--d": ".2s" } as React.CSSProperties}>Ready for order one</div>
      <div className="m-4 grid grid-cols-3 gap-3">
        {[0, 1, 2].map(n => <div key={n} className="s-drop grid aspect-square place-items-center rounded-lg bg-[#e4effc]" style={{ "--d": `${0.4 + n * 0.15}s` } as React.CSSProperties}><Mug className="w-3/5" /></div>)}
      </div>
    </div>
  );
}

function Stock() {
  return (
    <div className={`${card} w-full max-w-md`}>
      <p className="font-medium">Stock of one product</p>
      <svg viewBox="0 0 400 230" className="mt-3 w-full" role="img" aria-label="Stock falls to a reorder point, then a delivery fills it up again">
        <path d="M10 205H390" stroke="#071a31" strokeWidth="2" />
        <path d="M10 140H390" stroke="#ff6b4a" strokeWidth="2" strokeDasharray="7 6" />
        <text x="14" y="163" fontSize="15" fontWeight="600" fill="#b83d20">Reorder here</text>
        <path d="M10 30L220 185V45L390 160" pathLength="1" className="s-draw" fill="none" stroke="#2c6fc0" strokeWidth="6" strokeLinejoin="round" />
        <g className="s-late"><rect x="232" y="6" width="152" height="30" rx="6" fill="#071a31" /><text x="308" y="26" fontSize="15" fontWeight="600" fill="#fff" textAnchor="middle">Delivery arrives</text></g>
      </svg>
    </div>
  );
}

function Account() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className={`${card} border-2 border-coral`}><p className="font-medium">Your listing was removed</p><p className="text-zinc-600">Policy notice from the platform</p></div>
      {["Invoice from the supplier", "Photos of the packaging", "What went wrong, and the fix"].map((t, n) => (
        <div key={t} className={`${card} s-side flex items-center gap-3 py-3!`} style={{ "--d": `${0.25 + n * 0.2}s` } as React.CSSProperties}><Tick />{t}</div>
      ))}
      <div className="s-late rounded-xl bg-navy p-4 text-center font-medium text-white">Reply ready to send</div>
    </div>
  );
}

function Expand() {
  const spots = [["Amazon", 80, 44], ["eBay", 320, 44], ["Temu", 62, 160], ["Walmart", 338, 160], ["Etsy", 80, 276], ["Shopify", 320, 276]] as const;
  return (
    <svg viewBox="0 0 400 320" className="w-full max-w-md" role="img" aria-label="One product connected to Amazon, eBay, Temu, Walmart, Etsy and Shopify">
      {spots.map(([n, x, y], i) => <path key={n} d={`M200 160L${x} ${y}`} pathLength="1" className="s-draw" style={{ "--d": `${i * 0.12}s` } as React.CSSProperties} stroke="#071a31" strokeWidth="3" />)}
      <circle cx="200" cy="160" r="62" fill="#fff" />
      <svg x="157" y="120" width="88" height="80"><Mug /></svg>
      {spots.map(([n, x, y], i) => (
        <g key={n} className="s-pop" style={{ "--d": `${0.35 + i * 0.12}s`, transformOrigin: `${x}px ${y}px` } as React.CSSProperties}>
          <rect x={x - 54} y={y - 23} width="108" height="46" rx="12" fill="#fff" /><image href={`/platforms/${n.toLowerCase()}.svg`} x={x - 47} y={y - 12} width="24" height="24" /><text x={x - 16} y={y + 6} fontSize="16" fontWeight="500" fill="#071a31">{n}</text>
        </g>
      ))}
    </svg>
  );
}

const SCENES: Record<string, () => React.JSX.Element> = { manage: Manage, brand: Brand, listings: Listings, ads: Ads, business: Business, wholesale: Wholesale, setup: Setup, stock: Stock, account: Account, expand: Expand };

export default function Scene({ id, on, bare = false }: { id: string; on: boolean; bare?: boolean }) {
  const Drawing = SCENES[id];
  return <div className={`scene grid h-full w-full place-items-center ${bare ? "" : "p-5 sm:p-8"} ${on ? "on" : ""}`}><Drawing /></div>;
}
