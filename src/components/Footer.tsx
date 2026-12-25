import Link from "next/link";
import { PLATFORM_PAGES } from "@/lib/platforms";
import { SERVICES, SITE } from "@/lib/site";
import KbMark from "./KbMark";

const link = "inline-block py-1 underline-offset-4 hover:underline";

export default function Footer() {
  return (
    <footer className="bg-navy text-cream">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1.1fr_0.8fr_1.1fr_1.3fr] lg:px-8">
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
          <h2 className="mb-2 font-medium text-cream/70">Contact</h2>
          <ul>
            <li><a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a></li>
            <li><a href={SITE.phoneHref} className={link}>{SITE.phone}</a></li>
            <li className="py-1">{SITE.address}</li>
            <li className="py-1">{SITE.hours}</li>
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
