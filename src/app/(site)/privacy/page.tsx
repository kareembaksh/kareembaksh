import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" }, description: "How KB handles your details." };

const PARTS = [
  ["What we receive", "When you email, call or book a consultation, we receive the details you give us: your name, contact details, store or product link, and what you want to talk about."],
  ["How we use it", "We use your details to arrange and prepare your consultation and to reply to you. We do not sell them."],
  ["Who else handles it", "Vercel hosts this site and processes technical data such as your IP address to deliver it. If you book through Calendly, Calendly handles your booking under its own privacy policy. Videos on our blog may come from YouTube, which receives your IP address when the video loads. Our email provider handles the messages we exchange."],
  ["Past store orders", "This site used to be an online store. We keep order records from that time to handle returns and meet our legal duties."],
  ["Your choices", `Write to ${SITE.email} to see, correct or delete the information we hold about you.`],
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-lg sm:px-6">
      <h1 className="serif text-4xl sm:text-5xl">Privacy policy</h1>
      <p className="mt-4 text-navy/75">{SITE.legalName}, {SITE.address}. Last updated December 23, 2026.</p>
      {PARTS.map(([h, t]) => <section key={h} className="mt-8"><h2 className="text-2xl font-medium">{h}</h2><p className="mt-2">{t}</p></section>)}
    </main>
  );
}
