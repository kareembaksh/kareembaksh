"use client";

import { useState } from "react";
import { subscribeNewsletterFS } from "@/lib/firestore";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;

    setStatus("loading");
    try {
      // Save to Firestore
      await subscribeNewsletterFS(email);

      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
      return;
    }

    try {
      // Send via EmailJS if configured
      const serviceId  = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_NEWSLETTER_TEMPLATE;
      const publicKey  = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;
      if (serviceId && templateId && publicKey) {
        const emailjs = (await import("@emailjs/browser")).default;
        await emailjs.send(serviceId, templateId, { subscriber_email: email }, publicKey);
      }
    } catch (err) {
      console.warn("[newsletter] welcome email not sent:", err); // the subscription itself is saved
    }
  }

  return (
    <section className="py-16 bg-rose-500 on-colour">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
        <h2 className="display text-3xl sm:text-4xl text-white mb-3">Hear about new arrivals first</h2>
        <p className="text-white mb-8">
          Leave your email and we will write when new products land.
        </p>

        {status === "success" ? (
          <div className="flex items-center justify-center gap-3 py-4">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
              <svg className="w-5 h-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-white font-semibold">You&apos;re subscribed! Welcome to the KB family.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Email address"
              required
              className="flex-1 px-4 py-3 rounded-xl min-h-12 bg-white text-zinc-900 placeholder-zinc-500 text-base"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="px-6 py-3 bg-zinc-900 hover:bg-white hover:text-zinc-900 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
            >
              {status === "loading" ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
        )}
        {status === "error" && <p role="alert" className="text-white text-sm mt-4">That did not go through. Please try again.</p>}
      </div>
    </section>
  );
}
