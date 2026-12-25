import Link from "next/link";
import { PLATFORM_PAGES } from "@/lib/platforms";
import { SERVICES, SITE } from "@/lib/site";
import KbMark from "./KbMark";
import OfficeClock from "./OfficeClock";
import UsaFlag from "./UsaFlag";

const link = "inline-block py-1 underline-offset-4 hover:underline";
const round = "grid h-11 w-11 place-items-center rounded-full border border-cream/60";

/** An account without a url shows its icon and links nowhere */
const SOCIAL = [
  { name: "Facebook", url: SITE.facebook, icon: "M13.6 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.600 1.600-1.600h1.700V3.200c-.3 0-1.300-.1-2.400-.1-2.400 0-4.100 1.500-4.100 4.200v2.400H7.700v3.200h2.700V21z" },
  { name: "LinkedIn", url: SITE.linkedin, icon: "M4.500 9.500h3.300V20H4.500zM6.150 4a1.950 1.950 0 110 3.900 1.950 1.950 0 010-3.900zM10 9.500h3.150v1.450c.6-1 1.750-1.700 3.250-1.700 3 0 3.850 1.850 3.850 4.700V20h-3.300v-5.400c0-1.450-.35-2.450-1.650-2.450-1.350 0-2 .95-2 2.450V20H10z" },
  { name: "Instagram", url: SITE.instagram, icon: "M8 3h8a5 5 0 015 5v8a5 5 0 01-5 5H8a5 5 0 01-5-5V8a5 5 0 015-5zm0 1.900A3.100 3.100 0 004.900 8v8A3.100 3.100 0 008 19.100h8a3.100 3.100 0 003.100-3.100V8A3.100 3.100 0 0016 4.900zm4 2.600a4.500 4.500 0 110 9 4.500 4.500 0 010-9zm0 1.850a2.650 2.650 0 100 5.300 2.650 2.650 0 000-5.300zM16.900 6a1.100 1.100 0 110 2.200 1.100 1.100 0 010-2.200z" },
];

const SocialIcon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current"><path fillRule="evenodd" d={d} /></svg>;

export default function Footer() {
  return (
    <footer className="bg-navy text-cream">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1.1fr_0.8fr_1.1fr_1.4fr] lg:px-8">
        <div data-rise className="max-lg:col-span-2">
          <KbMark light className="h-14 w-14" />
          <p className="mt-4 max-w-56">We run ecommerce stores and brands on every platform.</p>
        </div>
        <div data-rise>
          <h2 className="mb-2 font-medium text-cream/70">Services</h2>
          <ul>{SERVICES.map(s => <li key={s.id}><Link href={`/services#${s.id}`} className={link}>{s.name}</Link></li>)}</ul>
        </div>
        <div data-rise>
          <h2 className="mb-2 font-medium text-cream/70">Platforms</h2>
          <ul>{PLATFORM_PAGES.map(p => <li key={p.slug}><Link href={`/platforms/${p.slug}`} className={link}>{p.name}</Link></li>)}</ul>
        </div>
        <div data-rise>
          <h2 className="mb-2 font-medium text-cream/70">Company</h2>
          <ul>
            <li><Link href="/book" className={link}>Free consultation call</Link></li>
            <li><Link href="/blog" className={link}>Blog</Link></li>
            <li><Link href="/#questions" className={link}>Questions</Link></li>
            <li><Link href="/privacy" className={link}>Privacy policy</Link></li>
            <li><Link href="/track-order" className={link}>Track a past store order</Link></li>
          </ul>
        </div>
        <address data-rise className="not-italic max-sm:col-span-2">
          <h2 className="sr-only">Contact</h2>
          <a href={`mailto:${SITE.email}`} className="inline-block text-xl font-medium underline-offset-4 hover:underline">{SITE.email}</a>
          <p className="mt-4 flex items-center gap-2.5 text-lg font-medium">USA <UsaFlag className="h-4 w-auto rounded-[2px]" /></p>
          <p className="mt-1">{SITE.address.replace(", United States", "")}</p>
          <a href={SITE.phoneHref} className={link}>{SITE.phone}</a>
          <h3 className="mt-4 text-sm text-cream/70">Working hours</h3>
          <p className="mt-0.5">{SITE.hours}</p>
          <h3 className="mt-4 text-sm text-cream/70">Time in New York now</h3>
          <p className="mt-0.5"><OfficeClock /></p>
          <h3 className="mt-4 text-sm text-cream/70">Client support</h3>
          <a href={`mailto:${SITE.supportEmail}`} className={link}>{SITE.supportEmail}</a>
          <h3 className="mt-3 text-sm text-cream/70">Jobs</h3>
          <a href={`mailto:${SITE.jobsEmail}`} className={link}>{SITE.jobsEmail}</a>
          <ul className="mt-4 flex gap-2.5">
            {SOCIAL.map(l => (
              <li key={l.name}>
                {l.url
                  ? <a href={l.url} target="_blank" rel="noopener noreferrer" aria-label={`KB on ${l.name}`} className={`${round} transition-colors hover:bg-cream hover:text-navy`}><SocialIcon d={l.icon} /></a>
                  : <span role="img" aria-label={`${l.name}, coming soon`} title="Coming soon" className={round}><SocialIcon d={l.icon} /></span>}
              </li>
            ))}
          </ul>
        </address>
      </div>
      <div className="mx-auto max-w-7xl border-t border-white/20 px-4 pb-24 pt-6 text-sm sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} {SITE.legalName}</p>
        <p className="mt-2 max-w-4xl text-white/80">KB is an independent company. It is not affiliated with or endorsed by Amazon, eBay, Temu, Walmart, Etsy, Shopify, TikTok or Meta. Their names are trademarks of their owners.</p>
      </div>
    </footer>
  );
}
