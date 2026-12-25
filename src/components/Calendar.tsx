"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

/** The Calendly calendar. Calendly reports how tall each step is, and the frame follows. */
export default function Calendar() {
  const [height, setHeight] = useState(700);

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== "https://calendly.com" || e.data?.event !== "calendly.page_height") return;
      const px = parseInt(e.data.payload?.height, 10);
      if (px > 100) setHeight(Math.min(px, 1600));
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  return (
    <div className="self-start overflow-hidden rounded-3xl bg-white text-navy shadow-[0_24px_60px_rgb(7_26_49/0.28)]">
      <iframe src={`${SITE.calendly}&embed_domain=${new URL(SITE.url).host}&embed_type=Inline&primary_color=2c6fc0&text_color=071a31`} title="Choose a time for your call" loading="lazy" style={{ height }} className="block w-full transition-[height] duration-300" />
      <p className="p-4 text-center">Calendar not showing? <a href={SITE.calendly} className="font-medium underline underline-offset-4">Open it on Calendly</a></p>
    </div>
  );
}
