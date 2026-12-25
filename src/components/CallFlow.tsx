import type { CSSProperties, ReactNode } from "react";

const STEPS: { title: string; text: string; picture: ReactNode }[] = [
  {
    title: "See real stores", text: "We show you how our clients’ stores are doing, with the names hidden.",
    picture: (
      <>
        <rect x="18" y="16" width="124" height="88" rx="10" fill="#fff" />
        <path d="M30 44h100M30 66h100M30 88h100" stroke="#071a31" strokeOpacity="0.12" strokeWidth="1.5" />
        <path className="cf-draw" pathLength="1" d="M30 84l16-8 14 4 16-20 14 6 16-22 24-14" stroke="#2c6fc0" strokeWidth="4" />
        <circle className="cf-pop" style={{ "--d": 5 } as CSSProperties} cx="130" cy="30" r="7" fill="#ff6b4a" />
      </>
    ),
  },
  {
    title: "Talk about yours", text: "New store, or one with problems? We check your account with you.",
    picture: (
      <>
        <g className="cf-pop" style={{ "--d": 0 } as CSSProperties}>
          <path d="M26 14h56a10 10 0 0110 10v26a10 10 0 01-10 10H42L28 72V60h-2a10 10 0 01-10-10V24a10 10 0 0110-10z" fill="#fff" />
          <path d="M54 26v22M43 37h22" stroke="#2c6fc0" strokeWidth="4.5" />
        </g>
        <g className="cf-pop" style={{ "--d": 4 } as CSSProperties}>
          <path d="M134 46H78a10 10 0 00-10 10v26a10 10 0 0010 10h40l14 12V92h2a10 10 0 0010-10V56a10 10 0 00-10-10z" fill="#071a31" />
          <path d="M106 57v13M106 80v.5" stroke="#ff8f74" strokeWidth="5" />
        </g>
      </>
    ),
  },
  {
    title: "Plan the set-up", text: "You see what to set up or fix, and what comes first.",
    picture: (
      <>
        <rect x="32" y="10" width="96" height="100" rx="10" fill="#fff" />
        {[0, 1, 2].map(i => (
          <g key={i} transform={`translate(44 ${24 + i * 28})`}>
            <rect width="18" height="18" rx="5" fill="#cfe2f7" />
            <path className="cf-draw" style={{ "--d": i * 3 } as CSSProperties} pathLength="1" d="M4 9.500l3.500 3.500 6.500-7.500" stroke="#2c6fc0" strokeWidth="3.5" />
            <path d={`M28 9h${[42, 32, 38][i]}`} stroke="#071a31" strokeOpacity="0.3" strokeWidth="5" />
          </g>
        ))}
      </>
    ),
  },
  {
    title: "We make it run", text: "After the call, if you say yes, we set it up and run it for you.",
    picture: (
      <>
        <path d="M34 50v46h64V50" fill="#fff" />
        <path d="M34 22h64l8 28H26z" fill="#2c6fc0" />
        <path d="M46 22l-4 28M66 22v28M86 22l4 28" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" />
        <path d="M58 96V68h16v28" fill="#cfe2f7" />
        <path d="M14 98h132" stroke="#071a31" strokeWidth="4" />
        {[0, 1].map(i => (
          <g key={i} className="cf-ship" style={{ "--d": i * 4 } as CSSProperties}>
            <g transform={`translate(${122 - i * 18} ${80})`}><rect width="15" height="15" rx="2.500" fill="#ff6b4a" /><path d="M7.500 0v6" stroke="#fff" strokeWidth="3" /></g>
          </g>
        ))}
        <g className="cf-pop" style={{ "--d": 9 } as CSSProperties}><circle cx="124" cy="34" r="14" fill="#1d8a68" /><path d="M117.500 34.500l4.500 4.500 8.500-9.500" stroke="#fff" strokeWidth="3.5" /></g>
      </>
    ),
  },
];

/** What happens in the consultation call: four pictures that play one after another. `down` stacks them at every width. */
export default function CallFlow({ card = "bg-[#e4effc]", down = false }: { card?: string; down?: boolean }) {
  const across = (classes: string) => (down ? "" : classes);
  return (
    <ol className={`call-flow grid gap-4 text-navy ${across("sm:grid-cols-2 lg:grid-cols-4")}`}>
      {STEPS.map((s, n) => (
        <li key={s.title} data-rise="" style={{ "--n": n } as CSSProperties} className="relative">
          <div className={`cf-card flex h-full items-center gap-4 rounded-3xl p-4 ${down ? "sm:gap-6 sm:p-5 lg:min-h-48 lg:gap-4" : "sm:block sm:p-5"} ${card}`}>
            <span className={`cf-panel block w-28 flex-none rounded-2xl ${down ? "sm:w-44 lg:w-36" : "sm:w-auto"}`}>
              <svg viewBox="0 0 160 120" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="block w-full">{s.picture}</svg>
            </span>
            <div>
              <h3 className={`t4 ${across("sm:mt-4")}`}><span className="text-[#2c6fc0]">{n + 1}.</span> {s.title}</h3>
              <p className="mt-1">{s.text}</p>
            </div>
          </div>
          {n < STEPS.length - 1 && (
            <span aria-hidden="true" className={`cf-arrow absolute z-10 grid h-8 w-8 place-items-center rounded-full bottom-[-1.5rem] ${down ? "left-14 sm:left-[5.75rem] lg:left-19" : `left-14 sm:bottom-auto sm:left-auto sm:right-[-1.5rem] sm:top-24 ${n === 1 ? "sm:max-lg:hidden" : ""}`}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 rotate-90 ${across("sm:rotate-0")}`}><path d="M9 5l7 7-7 7" /></svg>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
