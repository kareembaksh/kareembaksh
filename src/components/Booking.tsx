"use client";

import { useState } from "react";
import Script from "next/script";
import Letters from "./Letters";
import PlatformIcon from "./PlatformIcon";
import { PLATFORMS, SERVICES, SITE } from "@/lib/site";

export default function Booking({ heading: H = "h2" }: { heading?: "h1" | "h2" }) {
  return (
    <section id="book" className="sky mx-2 mb-2 scroll-mt-20 rounded-[2rem] py-14 text-cream sm:mx-6 sm:mb-6 sm:rounded-[3rem] lg:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <H data-rise="" data-letters="" className="display text-center text-4xl sm:text-6xl"><Letters>{"Book your 30\u2011minute consultation"}</Letters></H>
        <p data-rise="" className="mx-auto mb-10 mt-5 max-w-lg text-center text-lg">Tell us about your store or brand. We can run it for you, or advise you while you run it.</p>
        {SITE.calendly ? <Calendly /> : <EmailRequest />}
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
    <div className="overflow-hidden rounded-3xl bg-white text-navy">
      <div className="calendly-inline-widget h-[1050px] w-full md:h-[720px]" data-url={`${SITE.calendly}?primary_color=2c6fc0&text_color=071a31`} />
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />
      <p className="p-4 text-center">Calendar not showing? <a href={SITE.calendly} className="font-semibold underline underline-offset-4">Open it on Calendly</a></p>
    </div>
  );
}

function EmailRequest() {
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [topic, setTopic] = useState(SERVICES[0].name);
  const [times, setTimes] = useState("");
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const body = `Hello KB,\n\nI would like to book a 30-minute consultation.\n\nPlatforms: ${platforms.join(", ") || "not selling yet"}\nTopic: ${topic}\nTimes that suit me: ${times || "any"}\nStore or product link: `;

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  }

  return (
    <div data-rise className="rounded-3xl bg-white p-5 text-navy shadow-[0_24px_60px_rgb(7_26_49/0.28)] sm:p-8">
      <fieldset>
        <legend className="mb-3 text-lg font-medium">Where do you sell, or want to sell?</legend>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map(p => {
            const on = platforms.includes(p);
            return <button key={p} type="button" aria-pressed={on} onClick={() => setPlatforms(list => (list.includes(p) ? list.filter(x => x !== p) : [...list, p]))} className={`flex min-h-11 items-center gap-2 rounded-xl border border-navy pl-2.5 pr-3.5 font-medium transition-colors ${on ? "bg-navy text-white" : "hover:bg-paper"}`}><span className="grid h-7 w-7 place-items-center rounded-md bg-white"><PlatformIcon name={p} /></span>{p}</button>;
          })}
        </div>
      </fieldset>
      <label htmlFor="topic" className="mt-6 block text-lg font-medium">What do you need help with?</label>
      <select id="topic" value={topic} onChange={e => setTopic(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl border border-navy/50 bg-white px-3 text-base">
        {SERVICES.map(s => <option key={s.id}>{s.name}</option>)}
      </select>
      <label htmlFor="times" className="mt-6 block text-lg font-medium">Which days and times suit you?</label>
      <input id="times" value={times} onChange={e => setTimes(e.target.value)} placeholder="Tuesday after 2pm Eastern" className="mt-2 min-h-12 w-full rounded-xl border border-navy/50 px-3 text-base placeholder-zinc-500" />
      <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("30-minute consultation")}&body=${encodeURIComponent(body)}`} className="mt-6 grid min-h-13 place-items-center rounded-xl bg-navy px-6 text-center font-medium text-cream transition-colors hover:bg-[#1b4a80]">Write the email for me</a>
      <p className="mt-3 text-navy/75">This opens your email app with the details filled in. Press send there, and we reply with a time.</p>
      <p className="mt-3 text-navy/75">
        Nothing opened? <button type="button" onClick={copy} className="py-1 font-medium text-navy underline underline-offset-4">Copy the message</button> and send it to {SITE.email}.
        <span role="status" className="block font-medium text-navy">{copied === "yes" ? "Copied. Paste it into a new email." : copied === "no" ? "Your browser blocked copying. Email us in your own words instead." : ""}</span>
      </p>
    </div>
  );
}
