import type { CSSProperties } from "react";
import ServiceIcon from "./ServiceIcon";

const STEPS = [
  { icon: "chart", when: "First", title: "See real stores", text: "We show you how our clients’ stores are doing, with the names hidden." },
  { icon: "chat", when: "Then", title: "New store or existing one", text: "New? We discuss a feasibility plan and the set-up. Already selling? We check your store with you." },
  { icon: "wholesale", when: "Before we finish", title: "Plan the set-up", text: "You see what to set up or fix, and what comes first." },
  { icon: "setup", when: "After the call", title: "We make it run", text: "If you say yes, we set it up and run it for you." },
];

/** The call from top to bottom, on one line, for beside the calendar. The rows are equal, so the dot reaches each icon as it lights up. */
export default function CallSteps() {
  return (
    <div className="flex flex-col rounded-3xl bg-white p-6 text-navy shadow-[0_24px_60px_rgb(7_26_49/0.28)] sm:p-8 lg:max-h-[62rem]">
      <h2 className="t3">What we do in 30 minutes</h2>
      <ol className="steps steps-down relative mt-7 grid flex-1 auto-rows-fr">
        <li aria-hidden="true" role="presentation" className="absolute bottom-[calc(25%-2rem)] left-[31px] top-8 w-0.5 bg-[#cfe2f7]">
          <span className="steps-line absolute inset-0 bg-brand" />
          <span className="steps-dot" />
        </li>
        {STEPS.map((s, n) => (
          <li key={s.title} className="relative flex gap-5 pb-6">
            <span className="step-node grid h-16 w-16 flex-none place-items-center rounded-2xl" style={{ "--n": n } as CSSProperties}><ServiceIcon id={s.icon} className="h-8 w-8" /></span>
            <div>
              <p className="font-medium text-[#2c6fc0]">{s.when}</p>
              <h3 className="t4 mt-0.5">{s.title}</h3>
              <p className="mt-1.5 text-navy/80">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
