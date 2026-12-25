import Link from "next/link";
import { PLATFORM_PAGES } from "@/lib/platforms";
import { SERVICES, SITE } from "@/lib/site";
import KbMark from "./KbMark";
import OfficeClock from "./OfficeClock";
import UsaFlag from "./UsaFlag";

const link = "inline-block py-1 underline-offset-4 hover:underline";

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
          <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="KB on Facebook" className="mt-4 grid h-11 w-11 place-items-center rounded-full border border-cream/60 transition-colors hover:bg-cream hover:text-navy">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current"><path d="M13.6 21v-8.1h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.7v3.2h2.7V21z" /></svg>
          </a>
        </address>
      </div>
      <div className="mx-auto max-w-7xl border-t border-white/20 px-4 pb-24 pt-6 text-sm sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} {SITE.legalName}</p>
        <p className="mt-2 max-w-4xl text-white/80">KB is an independent company. It is not affiliated with or endorsed by Amazon, eBay, Temu, Walmart, Etsy, Shopify, TikTok or Meta. Their names are trademarks of their owners.</p>
      </div>
    </footer>
  );
}
