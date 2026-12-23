import Link from "next/link";
import BookButton from "@/components/BookButton";
import Booking from "@/components/Booking";
import HeroDesk from "@/components/HeroDesk";
import { SERVICES } from "@/lib/site";

const WRAP = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

const CALL = [
  { from: "First 5 minutes", title: "Your goals", text: "What you sell, where you sell it and what you want to change.", grow: 5 },
  { from: "Next 15 minutes", title: "Your store, together", text: "We open your listings, ads or account and go through them with you.", grow: 15 },
  { from: "Last 10 minutes", title: "What to fix first", text: "You leave with a short list of changes, in the order to make them.", grow: 10 },
];

const QUESTIONS = [
  { q: "Which platforms do you cover?", a: "Amazon, eBay, Temu, Walmart, Etsy, Shopify and TikTok Shop. If you sell somewhere else, ask us, because most of the work carries over." },
  { q: "I haven’t started selling yet. Can I still book?", a: "Yes. We can use the call to choose a platform for your product and list the first steps." },
  { q: "Do you need my password?", a: "No, and please never send it. On the call you can share your screen. If we work together later, you invite us as a user and can remove us at any time." },
  { q: "Can you guarantee more sales?", a: "No one can promise that, because buyers and platforms make those decisions. We tell you what we would change and why, and how to check whether it worked." },
];

export default function Home() {
  return (
    <main>
      <HeroDesk />

      <section className="py-16 lg:py-24">
        <div className={WRAP}>
          <h2 className="display text-4xl sm:text-5xl">What we help with</h2>
          <ul className="mt-10 border-t-2 border-navy">
            {SERVICES.map(s => (
              <li key={s.id} className="border-b border-zinc-300">
                <Link href={`/services#${s.id}`} className="service-row group grid gap-1 py-6 md:grid-cols-[2fr_3fr_auto] md:items-center md:gap-8">
                  <span className="text-2xl font-bold lg:text-3xl">{s.name}</span>
                  <span className="text-lg text-zinc-600 transition-colors group-hover:text-navy">{s.problem}</span>
                  <svg viewBox="0 0 40 24" fill="none" aria-hidden="true" className="hidden h-6 w-10 transition-transform duration-300 group-hover:translate-x-2 md:block"><path d="M1 12h36M27 2l10 10-10 10" stroke="currentColor" strokeWidth="3" /></svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="consultation" className="scroll-mt-18 bg-mint py-16 lg:py-24">
        <div className={WRAP}>
          <h2 className="display max-w-2xl text-4xl sm:text-5xl">How the 30 minutes work</h2>
          <ol className="mt-12 grid gap-10 md:flex md:gap-4">
            {CALL.map(c => (
              <li key={c.title} style={{ "--grow": c.grow } as React.CSSProperties} className="call-step">
                <div className="h-5 overflow-hidden rounded bg-white"><div className="fill h-full origin-left bg-navy" /></div>
                <p className="mt-4 font-semibold">{c.from}</p>
                <h3 className="mt-1 text-2xl font-bold">{c.title}</h3>
                <p className="mt-2 max-w-sm text-lg">{c.text}</p>
              </li>
            ))}
          </ol>
          <BookButton className="mt-12 bg-navy! text-white! hover:bg-[#1c456d]!" />
        </div>
      </section>

      <section id="questions" className="scroll-mt-18 py-16 lg:py-24">
        <div className={`${WRAP} grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16`}>
          <h2 className="display text-4xl sm:text-5xl">Questions sellers ask</h2>
          <div className="border-t-2 border-navy">
            {QUESTIONS.map((x, i) => (
              <details key={x.q} open={i === 0} className="border-b border-zinc-300">
                <summary className="cursor-pointer py-5 text-xl font-bold">{x.q}</summary>
                <p className="max-w-2xl pb-6 text-lg text-zinc-700">{x.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Booking />
    </main>
  );
}
