import type { Metadata } from "next";
import Link from "next/link";
import AdCalculator from "@/components/AdCalculator";
import BookButton from "@/components/BookButton";
import Booking from "@/components/Booking";
import Cover from "@/components/Cover";
import Hero from "@/components/Hero";
import Letters from "@/components/Letters";
import PlatformDesk from "@/components/PlatformDesk";
import Proof from "@/components/Proof";
import ServiceIcon from "@/components/ServiceIcon";
import WeekBoard from "@/components/WeekBoard";
import { POSTS } from "@/lib/posts";
import { SERVICES, SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Tells search engines who runs the site */
const BUSINESS = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "KB Ecommerce",
  legalName: SITE.legalName,
  url: SITE.url,
  logo: `${SITE.url}/apple-icon.png`,
  image: `${SITE.url}/opengraph-image.png`,
  email: SITE.email,
  telephone: SITE.phone,
  address: { "@type": "PostalAddress", addressLocality: "Jamaica", addressRegion: "NY", postalCode: "11432", addressCountry: "US" },
  openingHours: "Mo-Fr 09:00-17:00",
  makesOffer: SERVICES.map(s => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.work } })),
};

const WRAP = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

const CALL = [
  { title: "Your goals", text: "What you sell, where you sell it and what you want to change.", start: 0, minutes: 5 },
  { title: "Your free account check", text: "You share your screen, and we go through your listings, ads and account health with you.", start: 5, minutes: 15 },
  { title: "Your plan", text: "You leave with a short list of what to do first. Do it yourself, or hand it to us.", start: 20, minutes: 10 },
];

const AFTER = [
  { when: "After the call", title: "You get a written plan", text: "It says what we would do, in which order and what it costs. You pay nothing until you say yes." },
  { when: "When you say yes", title: "You invite us in", text: "You add us as a user on your store. The account, the money and the password stay with you." },
  { when: "First", title: "We fix what hurts most", text: "Usually that is a warning, a product running out or ads that waste money." },
  { when: "Every week", title: "You get one short note", text: "What we did, what changed and what comes next. You keep the final say." },
];

/** `see` is the id of the service that deals with the question */
const QUESTIONS: { topic: string; items: { q: string; a: string; see?: string }[] }[] = [
  {
    topic: "Starting out",
    items: [
      { q: "I don’t have an LLC. Can you still help me?", a: "Yes, we help you build the business from the start. We look at whether you need an LLC yet, prepare the applications for the company and tax number with you, and then set up your store. For legal or tax advice, we tell you when to ask a lawyer or an accountant.", see: "business" },
      { q: "I have a budget but no product. Where do I start?", a: "Start with the numbers, before you buy any stock. We compare product ideas by price, fees, shipping and competition, and choose the platform that suits the one you pick.", see: "setup" },
      { q: "Which platform should I sell on first?", a: "It depends on the product, your budget and how you ship. A handmade gift and a wholesale household item belong in different places. We help you choose one, get it working, and add the next one later.", see: "expand" },
    ],
  },
  {
    topic: "Approvals and account trouble",
    items: [
      { q: "I need brand approval to sell wholesale. What do you do?", a: "We check what the brand and the platform ask for, review your supplier and invoices, and prepare the application. The brand or platform makes the decision, so we can’t promise a yes. We do help you find out before you spend money on stock.", see: "wholesale" },
      { q: "My application or invoice was rejected. Can I try again?", a: "Often, yes. First we find out why it was refused, such as details that don’t match your account or a supplier the platform doesn’t accept. Then we fix that before you apply again.", see: "wholesale" },
      { q: "My account is suspended, or my listing was removed. Can you help?", a: "Yes. Send us the notice before you reply to it. We work out what the platform wants, collect the proof and write the reply with you. The platform decides the outcome.", see: "account" },
    ],
  },
  {
    topic: "A store that isn’t selling",
    items: [
      { q: "My brand is live but it isn’t selling. What is wrong?", a: "We look at three things in order: whether buyers find you, whether they click, and whether they buy. That shows if the problem is search, photos, price, reviews or ads, and what to fix first.", see: "brand" },
      { q: "I spend a lot on ads and make no profit. Can you fix that?", a: "We check which searches bring orders and which only cost money, then compare your ad cost with your margin. Sometimes the ads are fine and the price or the page is the problem.", see: "ads" },
    ],
  },
  {
    topic: "Working with KB",
    items: [
      { q: "Is the consultation call really free?", a: "Yes. The 30-minute call and the account check in it cost nothing, and you don’t have to hire us afterwards. You share your screen, so we never need your password." },
      { q: "Do you run the store, or only advise me?", a: "Both. We can run the whole store or brand, take over one part such as ads, or advise you while you do the work.", see: "manage" },
      { q: "Do I keep my account, and do you need my password?", a: "The account, the brand and the money stay in your name. Never send us your password. You invite us as a user, and you can remove us at any time." },
      { q: "Can you guarantee sales?", a: "No, and be careful with anyone who does. Buyers and platforms make those decisions. We tell you what we would change and why, and how to check whether it worked." },
    ],
  },
];

/** A 30-minute dial with this part of the call marked on it */
function Ring({ start, minutes }: { start: number; minutes: number }) {
  const round = 2 * Math.PI * 70;
  const len = (minutes / 30) * round;
  return (
    <svg viewBox="0 0 200 200" className="h-4/5" role="img" aria-label={`Minutes ${start} to ${start + minutes}`}>
      <circle cx="100" cy="100" r="92" fill="#fff" />
      <circle cx="100" cy="100" r="70" fill="none" stroke="#e4effc" strokeWidth="18" />
      <circle cx="100" cy="100" r="70" fill="none" stroke="#2c6fc0" strokeWidth="18" strokeDasharray={`${len} ${round}`} transform={`rotate(${(start / 30) * 360 - 90} 100 100)`} className="ring-arc" style={{ "--len": `${len}px` } as React.CSSProperties} />
      <text x="100" y="106" textAnchor="middle" fontSize="42" fontWeight="500" fill="#071a31">{minutes}</text>
      <text x="100" y="130" textAnchor="middle" fontSize="18" fill="#071a31">minutes</text>
    </svg>
  );
}

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(BUSINESS) }} />
      <Hero />

      <PlatformDesk />

      <section id="services" className={`${WRAP} scroll-mt-20 pb-16 lg:pb-28`}>
        <h2 data-rise="" data-letters="" className="display mx-auto max-w-2xl text-center text-4xl sm:text-6xl"><Letters>Everything we can run for you</Letters></h2>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:mt-14 lg:grid-cols-5">
          {SERVICES.map(s => (
            <li key={s.id} data-rise="">
              <Link href={`/services#${s.id}`} className="flex h-full min-h-32 flex-col justify-between gap-6 rounded-3xl bg-paper p-5 text-lg font-medium leading-snug transition-colors hover:bg-navy hover:text-cream lg:min-h-40"><ServiceIcon id={s.id} className="h-8 w-8" />{s.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      <Proof />

      <section id="week" className="sky mx-2 scroll-mt-20 rounded-[2rem] py-14 text-cream sm:mx-6 sm:rounded-[3rem] lg:py-24">
        <div className={WRAP}>
          <div className="mx-auto mb-10 max-w-2xl text-center lg:mb-14">
            <h2 data-rise="" data-letters="" className="display text-4xl sm:text-6xl"><Letters>A week with KB running your store</Letters></h2>
            <p data-rise="" className="mx-auto mt-5 max-w-lg text-lg">An example week. Yours depends on your platforms and products.</p>
          </div>
          <WeekBoard />
        </div>
      </section>

      <section id="consultation" className="scroll-mt-18 py-16 lg:py-28">
        <div className={WRAP}>
          <h2 data-rise="" data-letters="" className="display mx-auto max-w-xl text-center text-4xl sm:text-6xl"><Letters>Start with a free account check</Letters></h2>
          <p data-rise="" className="mx-auto mt-5 max-w-lg text-center text-lg text-navy/80">It is part of your free 30-minute consultation call. No store yet? We plan your first steps instead.</p>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {CALL.map(c => (
              <li key={c.title} data-rise className="dial">
                <div className="sky sky-soft grid aspect-[4/3] place-items-center rounded-[2rem]"><Ring start={c.start} minutes={c.minutes} /></div>
                <h3 className="mt-5 text-xl font-medium">{c.title}</h3>
                <p className="mt-1 max-w-sm text-lg text-navy/80">{c.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 text-center"><BookButton /></p>
        </div>
      </section>

      <section id="after" className={`${WRAP} scroll-mt-20 pb-16 lg:pb-28`}>
        <h2 data-rise="" data-letters="" className="display max-w-2xl text-4xl sm:text-5xl"><Letters>If you want us to run it</Letters></h2>
        <ol className="mt-10 grid lg:mt-14 lg:grid-cols-4">
          {AFTER.map(a => (
            <li key={a.title} data-rise="" className="relative border-l-2 border-brand pb-10 pl-7 last:pb-0 lg:border-l-0 lg:border-t-2 lg:pb-0 lg:pl-0 lg:pr-8 lg:pt-8">
              <span aria-hidden="true" className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-brand lg:-top-[9px] lg:left-0" />
              <p className="font-medium text-[#2c6fc0]">{a.when}</p>
              <h3 className="mt-1 text-xl font-medium">{a.title}</h3>
              <p className="mt-2 text-lg text-navy/80">{a.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="calculator" className={`${WRAP} grid scroll-mt-20 items-center gap-8 pb-16 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:pb-28`}>
        <div>
          <h2 data-rise="" data-letters="" className="display text-4xl sm:text-5xl"><Letters>Are your ads making money?</Letters></h2>
          <p data-rise="" className="mt-4 max-w-sm text-lg text-navy/80">Put in one product and see how much you can spend on ads before you lose money.</p>
          <p data-rise="" className="mt-4"><Link href="/blog/are-your-ads-making-money" className="inline-block py-1 text-lg font-medium underline underline-offset-4">How to use this number</Link></p>
        </div>
        <div data-rise=""><AdCalculator className="lg:p-10!" /></div>
      </section>

      <section id="questions" className="scroll-mt-18 bg-paper py-16 lg:py-28">
        <div className={`${WRAP} grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16`}>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 data-rise="" data-letters="" className="serif text-4xl sm:text-5xl"><Letters>Questions sellers ask us</Letters></h2>
            <p data-rise="" className="mt-4 max-w-sm text-lg text-navy/80">Is yours not here? Bring it to your free call.</p>
            <p data-rise="" className="mt-6"><BookButton /></p>
          </div>
          <div className="grid gap-12">
            {QUESTIONS.map((group, g) => (
              <div key={group.topic}>
                <h3 data-rise="" className="display mb-4 text-2xl">{group.topic}</h3>
                <div className="border-t border-navy/15">
                  {group.items.map((x, i) => (
                    <details key={x.q} name="questions" data-rise="" open={g === 0 && i === 0} className="border-b border-navy/15">
                      <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-xl font-medium">
                        {x.q}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="faq-plus h-6 w-6 flex-none"><path d="M12 5v14M5 12h14" /></svg>
                      </summary>
                      <p className="max-w-2xl text-lg text-navy/80">{x.a}</p>
                      <p className="pb-6 pt-2">{x.see && <Link href={`/services#${x.see}`} className="inline-block py-1 font-medium underline underline-offset-4">See {SERVICES.find(s => s.id === x.see)!.name}</Link>}</p>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="guides" className={`${WRAP} py-16 lg:py-28`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 data-rise="" data-letters="" className="serif text-4xl sm:text-5xl"><Letters>Read before you spend</Letters></h2>
          <Link href="/blog" className="py-1 text-lg font-medium underline underline-offset-4">All guides</Link>
        </div>
        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
          {POSTS.slice(0, 3).map(p => (
            <article key={p.slug} data-rise="" className="group relative">
              <Cover id={p.service} />
              <h3 className="mt-5 text-xl font-medium"><Link href={`/blog/${p.slug}`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.title}</Link></h3>
              <p className="mt-2 text-lg text-navy/80">{p.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <Booking />
    </main>
  );
}
