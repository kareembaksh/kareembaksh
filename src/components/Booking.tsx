import Calendar from "./Calendar";
import CallFlow from "./CallFlow";
import Letters from "./Letters";
import ServiceIcon from "./ServiceIcon";
import { SITE } from "@/lib/site";

const EXPECT = [
  { icon: "manage", title: "Confirmed right away", text: "Pick a time, and Calendly emails you the confirmation with a Google Meet link." },
  { icon: "wholesale", title: "What we do in 30 minutes", text: "We show you real client stores, check yours with you and plan what to set up first." },
  { icon: "move", title: "Move it if you need to", text: "Use the link in your confirmation email to change the time or cancel." },
];

export default function Booking({ heading: H = "h2" }: { heading?: "h1" | "h2" }) {
  return (
    <section id="book" className="sky mx-2 mb-2 scroll-mt-20 rounded-[2rem] py-14 text-cream sm:mx-6 sm:mb-6 sm:rounded-[3rem] lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <H data-rise="" data-letters="" className="t2 text-center"><Letters>Book your free consultation call</Letters></H>
        <p data-rise="" className="mx-auto mt-5 max-w-lg text-center text-lg">Choose a time below. The 30 minutes include a free check of your seller account.</p>
        {H === "h1" && <div className="mx-auto mt-10 max-lg:hidden"><CallFlow card="bg-white" /></div>}
        <div className="mt-10 grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
          <Calendar />
          <ul className={`grid gap-4 text-navy lg:grid-cols-1 ${H === "h1" ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {EXPECT.filter(e => H !== "h1" || e.icon !== "wholesale").map(e => (
              <li key={e.title} data-rise="" className="rounded-3xl bg-white p-6">
                <ServiceIcon id={e.icon} className="h-7 w-7 text-[#2c6fc0]" />
                <h3 className="t4 mb-1.5 mt-4">{e.title}</h3>
                <p>{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
        {H === "h1" && <div className="mt-10 lg:hidden"><h2 className="t3 mb-5 text-center">What we do in 30 minutes</h2><CallFlow card="bg-white" /></div>}
      </div>
      <div id="contact" className="mx-auto mt-10 max-w-3xl scroll-mt-24 px-4 sm:px-6 lg:mt-14">
        <h2 data-rise="" className="t3 mb-5 text-center">Or contact us directly</h2>
        <ul className="grid gap-3 text-navy sm:grid-cols-[1.25fr_1fr_1fr]">
          <Contact label="Email" icon="M3 6h18v12H3zM3 7l9 7 9-7" href={`mailto:${SITE.email}`}>{SITE.email}</Contact>
          <Contact label="Phone" icon="M6 3h4l2 5-2.5 1.8a12 12 0 005 5L16 12l5 2v4c0 1.700-1.300 3-3 3C10 21 3 14 3 6c0-1.700 1.300-3 3-3z" href={SITE.phoneHref}>{SITE.phone}</Contact>
          <Contact label="Address" icon="M12 21c4.500-5 7-8.500 7-11.500a7 7 0 10-14 0C5 12.500 7.500 16 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z">{SITE.address}</Contact>
        </ul>
        <p className="mt-5 text-center text-navy">{SITE.hours}</p>
        <ul className="mt-1 flex flex-wrap justify-center gap-x-8 text-center text-navy">
          <li>Already a client? <a href={`mailto:${SITE.supportEmail}`} className="inline-block py-1 underline underline-offset-4">{SITE.supportEmail}</a></li>
          <li>Looking for a job? <a href={`mailto:${SITE.jobsEmail}`} className="inline-block py-1 underline underline-offset-4">{SITE.jobsEmail}</a></li>
        </ul>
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
