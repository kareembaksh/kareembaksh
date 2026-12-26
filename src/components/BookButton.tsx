import Link from "next/link";

const LOOKS = {
  dark: "bg-profit text-white hover:bg-navy",
  light: "bg-mint text-navy hover:bg-white",
};

export default function BookButton({ look = "dark", className = "", children = "Free consultation call" }: { look?: keyof typeof LOOKS; className?: string; children?: React.ReactNode }) {
  return (
    <Link href="/book" className={`btn inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl px-5 font-medium ${LOOKS[look]} ${className}`}>
      {children}
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="btn-arrow h-4.5 w-4.5 flex-none"><path d="M3.5 10h13M11 4.5l5.5 5.5-5.5 5.5" /></svg>
    </Link>
  );
}
