import BookButton from "@/components/BookButton";
import Booking from "@/components/Booking";
import Hero from "@/components/Hero";
import Letters from "@/components/Letters";
import PlatformDesk from "@/components/PlatformDesk";
import WeekBoard from "@/components/WeekBoard";

const WRAP = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

const CALL = [
  { title: "Your goals", text: "What you sell, where you sell it and what you want to change.", start: 0, minutes: 5 },
  { title: "Your store, together", text: "We open your listings, ads or account and go through them with you.", start: 5, minutes: 15 },
  { title: "Your plan", text: "You leave with a short list of what to do first. Do it yourself, or hand it to us.", start: 20, minutes: 10 },
];

const QUESTIONS = [
  { q: "Do you run the store or only advise?", a: "Both. We can run the whole store or brand for you, take over one part such as ads, or advise you while you do the work yourself." },
  { q: "Who owns the store?", a: "You do. The account, the brand and the money stay in your name. You invite us as a user and can remove us at any time." },
  { q: "Which platforms do you cover?", a: "Amazon, eBay, Temu, Walmart, Etsy, Shopify and TikTok Shop. If you sell somewhere else, ask us, because most of the work carries over." },
  { q: "I haven’t started selling yet. Can I still book?", a: "Yes. We can use the call to choose a platform for your product and list the first steps." },
  { q: "Do you need my password?", a: "No, and please never send it. On the call you can share your screen. To work in your store, we use the access you give us as an invited user." },
  { q: "Can you guarantee more sales?", a: "No one can promise that, because buyers and platforms make those decisions. We tell you what we would change and why, and how to check whether it worked." },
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
      <Hero />

      <PlatformDesk />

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
          <h2 data-rise="" data-letters="" className="display mx-auto max-w-xl text-center text-4xl sm:text-6xl"><Letters>It starts with 30 minutes</Letters></h2>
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

      <section id="questions" className="scroll-mt-18 bg-paper py-16 lg:py-28">
        <div className={`${WRAP} grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16`}>
          <h2 data-rise="" data-letters="" className="serif text-4xl sm:text-5xl"><Letters>Questions sellers ask</Letters></h2>
          <div className="border-t border-navy/15">
            {QUESTIONS.map((x, i) => (
              <details key={x.q} data-rise open={i === 0} className="border-b border-navy/15">
                <summary className="cursor-pointer py-5 text-xl font-medium">{x.q}</summary>
                <p className="max-w-2xl pb-6 text-lg text-navy/80">{x.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="pt-2 sm:pt-6"><Booking /></div>
    </main>
  );
}
