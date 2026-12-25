import Letters from "./Letters";
import { SITE } from "@/lib/site";

export default function Booking({ heading: H = "h2" }: { heading?: "h1" | "h2" }) {
  return (
    <section id="book" className="sky mx-2 mb-2 scroll-mt-20 rounded-[2rem] py-14 text-cream sm:mx-6 sm:mb-6 sm:rounded-[3rem] lg:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <H data-rise="" data-letters="" className="display text-center text-4xl sm:text-6xl"><Letters>Book your free consultation call</Letters></H>
        <p data-rise="" className="mx-auto mb-10 mt-5 max-w-lg text-center text-lg">Choose a time below. The 30 minutes include a free check of your seller account.</p>
        <Calendly />
      </div>
      <div id="contact" className="mx-auto mt-10 max-w-3xl scroll-mt-24 px-4 sm:px-6 lg:mt-14">
        <h2 data-rise="" className="display mb-5 text-center text-2xl sm:text-3xl">Or contact us directly</h2>
        <ul className="grid gap-3 text-navy sm:grid-cols-[1.25fr_1fr_1fr]">
          <Contact label="Email" icon="M3 6h18v12H3zM3 7l9 7 9-7" href={`mailto:${SITE.email}`}>{SITE.email}</Contact>
          <Contact label="Phone" icon="M6 3h4l2 5-2.5 1.8a12 12 0 005 5L16 12l5 2v4c0 1.700-1.300 3-3 3C10 21 3 14 3 6c0-1.700 1.300-3 3-3z" href={SITE.phoneHref}>{SITE.phone}</Contact>
          <Contact label="Address" icon="M12 21c4.500-5 7-8.500 7-11.500a7 7 0 10-14 0C5 12.500 7.500 16 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z">{SITE.address}</Contact>
        </ul>
        <p className="mt-5 text-center text-navy">{SITE.hours}</p>
      </div>
    </section>
  );
}

function Contact({ label, icon, href, children }: { label: string; icon: string; href?: string; children: string }) {
  return (
    <li data-rise="" className="rounded-3xl bg-white p-5">
      <span className="flex items-center gap-2.5 font-medium">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true" className="h-6 w-6"><path d={icon} /></svg>
        {label}
      </span>
      <span className="mt-2 block break-words">{href ? <a href={href} className="inline-block py-1 underline underline-offset-4">{children}</a> : children}</span>
    </li>
  );
}

function Calendly() {
  return (
    <div className="overflow-hidden rounded-3xl bg-white text-navy shadow-[0_24px_60px_rgb(7_26_49/0.28)]">
      <iframe src={`${SITE.calendly}?embed_domain=${new URL(SITE.url).host}&embed_type=Inline&primary_color=2c6fc0&text_color=071a31`} title="Choose a time for your call" loading="lazy" className="block h-[1050px] w-full md:h-[720px]" />
      <p className="p-4 text-center">Calendar not showing? <a href={SITE.calendly} className="font-medium underline underline-offset-4">Open it on Calendly</a></p>
    </div>
  );
}
