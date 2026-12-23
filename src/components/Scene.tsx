import Mug from "./Mug";

const card = "rounded-2xl bg-white p-4 text-navy shadow-[0_18px_44px_rgb(7_26_49/0.2)]";
const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 flex-none"><circle cx="12" cy="12" r="12" fill="#2c6fc0" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#fff" strokeWidth="2.4" /></svg>;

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
          <rect x={x - 54} y={y - 23} width="108" height="46" rx="10" fill="#071a31" /><text x={x} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="#fff">{n}</text>
        </g>
      ))}
    </svg>
  );
}

const SCENES: Record<string, () => React.JSX.Element> = { listings: Listings, ads: Ads, setup: Setup, stock: Stock, account: Account, expand: Expand };

export default function Scene({ id, on }: { id: string; on: boolean }) {
  const Drawing = SCENES[id];
  return <div className={`scene grid h-full w-full place-items-center p-5 sm:p-8 ${on ? "on" : ""}`}><Drawing /></div>;
}
