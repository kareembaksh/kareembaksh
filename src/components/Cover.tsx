"use client";

import { useEffect, useRef, useState } from "react";
import Scene from "./Scene";

/** A service picture as a blog cover. It plays when it comes into view. */
export default function Cover({ id, className = "h-64" }: { id: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={root} aria-hidden="true" className={`sky sky-soft rounded-[2rem] ${className}`}>
      <div className="absolute left-1/2 top-1/2 h-[420px] w-[440px] -translate-x-1/2 -translate-y-1/2 scale-[0.6]"><Scene id={id} on={on} bare /></div>
    </div>
  );
}
