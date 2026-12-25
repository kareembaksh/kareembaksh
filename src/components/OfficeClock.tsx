"use client";
import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "2-digit" });
const now = () => format.format(new Date()).replace(/^(\w+),? /, "$1, ");
const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};

/** The time in New York. Empty until the page is live in the browser, so a cached page never shows an old time. */
export default function OfficeClock() {
  const time = useSyncExternalStore(subscribe, now, () => "");
  return <span className="tabular-nums">{time || "\u00a0"}</span>;
}
