import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BookButton from "@/components/BookButton";
import Booking from "@/components/Booking";
import Letters from "@/components/Letters";
import PlatformIcon from "@/components/PlatformIcon";
import Scene from "@/components/Scene";
import ServiceIcon from "@/components/ServiceIcon";
import { PLATFORM_PAGES } from "@/lib/platforms";
import { shareImage } from "@/lib/share";
import { SERVICES, SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

const WRAP = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export const dynamicParams = false;
export const generateStaticParams = () => PLATFORM_PAGES.map(p => ({ slug: p.slug }));

/** Platforms with their own share picture. The others use the general one. */
const SHARE_PICTURES = ["amazon", "ebay", "temu", "walmart"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = PLATFORM_PAGES.find(x => x.slug === slug);
  if (!p) return {};
  const url = `/platforms/${slug}`;
  const page: Metadata = { title: p.title, description: p.summary, alternates: { canonical: url } };
  if (!SHARE_PICTURES.includes(slug)) return page;
  const images = [shareImage(`platform-${slug}`, `The hard parts of selling on ${p.name}`)];
  return {
    ...page,
    openGraph: { type: "website", siteName: "KB Ecommerce", url, title: p.title, description: p.summary, images },
    twitter: { card: "summary_large_image", images },
  };
}

export default async function PlatformPage({ params }: Props) {
  const { slug } = await params;
  const p = PLATFORM_PAGES.find(x => x.slug === slug);
  if (!p) notFound();
  const data = { "@context": "https://schema.org", "@type": "Service", name: p.title, description: p.summary, url: `${SITE.url}/platforms/${slug}`, areaServed: "US", provider: { "@type": "ProfessionalService", name: "KB Ecommerce", url: SITE.url } };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <section className="sky mx-2 rounded-[2rem] px-4 py-10 text-cream sm:mx-6 sm:rounded-[3rem] sm:px-8 lg:px-14 lg:py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div>
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white"><PlatformIcon name={p.name} className="h-11 w-11" /></span>
            <h1 className="letters-now t1 mt-6"><Letters>{p.headline}</Letters></h1>
            <p className="rise-1 mt-6 max-w-lg text-lg leading-snug sm:text-xl">{p.summary}</p>
            <div className="rise-2 mt-8"><BookButton look="light" /></div>
          </div>
          <div className="rise-3 relative h-[400px] lg:h-[460px]" aria-hidden="true"><Scene id={p.scene} on bare /></div>
        </div>
      </section>

      <section className={`${WRAP} py-16 lg:py-28`}>
        <h2 data-rise="" data-letters="" className="t2 max-w-2xl max-lg:mx-auto max-lg:text-center"><Letters>What we look after for you</Letters></h2>
        <ul className="mt-10 border-t border-navy/15 lg:mt-14">
          {p.jobs.map(j => (
            <li key={j.title} data-rise="" className="grid gap-2 border-b border-navy/15 py-7 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-9">
              <h3 className="t3">{j.title}</h3>
              <p className="max-w-2xl text-lg text-navy/80 lg:text-xl">{j.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-paper py-16 lg:py-28">
        <div className={`${WRAP} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 data-rise="" className="t3">What you need to start</h2>
            <ul className="mt-6 grid gap-4 text-lg">
              {p.start.map(s => (
                <li key={s} data-rise="" className="flex gap-3">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 h-6 w-6 flex-none"><circle cx="12" cy="12" r="12" fill="#2c6fc0" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#fff" strokeWidth="2.4" /></svg>
                  {s}
                </li>
              ))}
            </ul>
            <p data-rise="" className="mt-6 text-lg text-navy/80">Missing something? We go through it on the free call.</p>
          </div>
          <div data-rise="" className="self-start rounded-[2rem] bg-white p-6 sm:p-9">
            <h2 className="t3">{p.rule.title}</h2>
            <p className="mt-4 text-lg">{p.rule.text}</p>
            {p.rule.source && <p className="mt-5 text-navy/75">Source: <a href={p.rule.source.url} target="_blank" rel="noopener" className="underline underline-offset-4">{p.rule.source.label}</a>. Checked December 2026.</p>}
          </div>
        </div>
      </section>

      <section className={`${WRAP} py-16 lg:py-28`}>
        <div className="grid gap-4 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <h2 data-rise="" className="t3">{p.question.q}</h2>
          <p data-rise="" className="max-w-2xl text-lg lg:text-xl">{p.question.a}</p>
        </div>
        <ul className="mt-12 grid gap-3 sm:grid-cols-3">
          {p.services.map(id => {
            const s = SERVICES.find(x => x.id === id)!;
            return (
              <li key={id} data-rise="">
                <Link href={`/services#${id}`} className="tile flex h-full min-h-24 items-center gap-4 rounded-3xl bg-paper p-5 text-lg font-medium leading-snug sm:min-h-36 sm:flex-col sm:items-start sm:justify-between"><ServiceIcon id={id} className="h-8 w-8" />{s.name}</Link>
              </li>
            );
          })}
        </ul>
        <h2 className="mt-14 font-medium">Other platforms we run</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {PLATFORM_PAGES.filter(x => x !== p).map(x => (
            <li key={x.slug}><Link href={`/platforms/${x.slug}`} className="flex min-h-11 items-center gap-2 rounded-xl bg-paper pl-2.5 pr-3.5 font-medium transition-colors hover:bg-[#e4effc]"><PlatformIcon name={x.name} />{x.name}</Link></li>
          ))}
        </ul>
      </section>

      <Booking />
    </main>
  );
}
