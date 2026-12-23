"use client";

import { useState } from "react";
import Script from "next/script";
import { PLATFORMS, SERVICES, SITE } from "@/lib/site";

export default function Booking({ heading: H = "h2" }: { heading?: "h1" | "h2" }) {
  return (
    <section id="book" className="scroll-mt-18 bg-brand py-16 text-navy lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:px-8">
        <div>
          <H className="display text-4xl sm:text-5xl">Book your 30‑minute consultation</H>
          <p className="mt-5 max-w-md text-lg">Have your store or product link ready. That is all we need to start.</p>
          <dl className="mt-8 grid gap-4 text-lg">
            <div><dt className="font-bold">Email</dt><dd><a href={`mailto:${SITE.email}`} className="underline underline-offset-4">{SITE.email}</a></dd></div>
            <div><dt className="font-bold">Phone</dt><dd><a href={SITE.phoneHref} className="underline underline-offset-4">{SITE.phone}</a></dd></div>
            <div><dt className="font-bold">Address</dt><dd>{SITE.address}</dd></div>
          </dl>
        </div>
        {SITE.calendly ? <Calendly /> : <EmailRequest />}
      </div>
    </section>
  );
}

function Calendly() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white">
      <div className="calendly-inline-widget h-[1050px] w-full md:h-[720px]" data-url={`${SITE.calendly}?primary_color=1c9c83&text_color=102a43`} />
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />
      <p className="p-4 text-center">Calendar not showing? <a href={SITE.calendly} className="font-semibold underline underline-offset-4">Open it on Calendly</a></p>
    </div>
  );
}

function EmailRequest() {
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [topic, setTopic] = useState(SERVICES[0].name);
  const [times, setTimes] = useState("");
  const body = `Hello KB,\n\nI would like to book a 30-minute consultation.\n\nPlatforms: ${platforms.join(", ") || "not selling yet"}\nTopic: ${topic}\nTimes that suit me: ${times || "any"}\nStore or product link: `;

  return (
    <div className="rounded-2xl bg-white p-5 sm:p-8">
      <fieldset>
        <legend className="mb-3 text-lg font-bold">Where do you sell, or want to sell?</legend>
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map(p => {
            const on = platforms.includes(p);
            return <button key={p} type="button" aria-pressed={on} onClick={() => setPlatforms(list => (list.includes(p) ? list.filter(x => x !== p) : [...list, p]))} className={`min-h-11 rounded-lg border-2 border-navy px-4 font-semibold transition-colors ${on ? "bg-navy text-white" : "hover:bg-mint"}`}>{p}</button>;
          })}
        </div>
      </fieldset>
      <label htmlFor="topic" className="mt-6 block text-lg font-bold">What should we look at?</label>
      <select id="topic" value={topic} onChange={e => setTopic(e.target.value)} className="mt-2 min-h-12 w-full rounded-lg border-2 border-navy bg-white px-3 text-base">
        {SERVICES.map(s => <option key={s.id}>{s.name}</option>)}
      </select>
      <label htmlFor="times" className="mt-6 block text-lg font-bold">Which days and times suit you?</label>
      <input id="times" value={times} onChange={e => setTimes(e.target.value)} placeholder="Tuesday after 2pm Eastern" className="mt-2 min-h-12 w-full rounded-lg border-2 border-navy px-3 text-base placeholder-zinc-500" />
      <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("30-minute consultation")}&body=${encodeURIComponent(body)}`} className="mt-6 grid min-h-13 place-items-center rounded-lg bg-navy px-6 text-center font-semibold text-white transition-colors hover:bg-[#1c456d]">Write the email for me</a>
      <p className="mt-3 text-zinc-600">This opens your email app with the details filled in. Press send there, and we reply with a time.</p>
    </div>
  );
}
