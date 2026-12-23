import Link from "next/link";

export default function BookButton({ className = "", children = "Book a 30-min consultation" }: { className?: string; children?: React.ReactNode }) {
  return (
    <Link href="/book" className={`inline-grid min-h-13 place-items-center rounded-lg bg-brand px-6 text-center font-semibold text-navy transition-colors hover:bg-white hover:text-navy ${className}`}>
      {children}
    </Link>
  );
}
