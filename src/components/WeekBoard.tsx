"use client";

import { useEffect, useRef, useState } from "react";
import ServiceIcon from "./ServiceIcon";

const WEEK = [
  { day: "Monday", icon: "stock", jobs: ["Check stock on every platform", "Plan the reorders"] },
  { day: "Tuesday", icon: "ads", jobs: ["Block searches that waste money", "Reset bids around your margin"] },
  { day: "Wednesday", icon: "listings", jobs: ["Improve the weakest listings", "Update photos and prices"] },
  { day: "Thursday", icon: "account", jobs: ["Answer platform notices", "Check returns and reviews"] },
  { day: "Friday", icon: "manage", jobs: ["Compare sales with ad spend", "Send you the week in one note"] },
];

/** The week ticks itself off once, when it comes into view. */
export default function WeekBoard() {
  const root = useRef<HTMLOListElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -30% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={root} className={`week grid gap-3 lg:grid-cols-5 ${on ? "on" : ""}`}>
      {WEEK.map((d, n) => (
        <li key={d.day} className="week-day relative overflow-hidden rounded-3xl bg-white p-5 text-navy" style={{ "--n": n } as React.CSSProperties}>
          <span className="week-fill" aria-hidden="true" />
          <h3 className="flex items-center gap-3 text-xl font-medium lg:block">
            <span className="mb-0 block lg:mb-4"><ServiceIcon id={d.icon} /></span>{d.day}
          </h3>
          <ul className="mt-3 grid gap-3 lg:mt-4">
            {d.jobs.map((j, k) => (
              <li key={j} className="flex gap-2.5 leading-snug" style={{ "--k": k } as React.CSSProperties}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 flex-none"><circle cx="12" cy="12" r="11" fill="#fff" stroke="#2c6fc0" strokeWidth="1.6" /><circle cx="12" cy="12" r="12" fill="#2c6fc0" className="week-dot" /><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#fff" strokeWidth="2.4" pathLength="1" className="week-tick" /></svg>
                {j}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
