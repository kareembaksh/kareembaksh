import Link from "next/link";

const LOOKS = {
  dark: "bg-navy text-cream hover:bg-[#1b4a80]",
  light: "bg-cream text-navy hover:bg-navy hover:text-cream",
};

export default function BookButton({ look = "dark", className = "", children = "Book a 30-min consultation" }: { look?: keyof typeof LOOKS; className?: string; children?: React.ReactNode }) {
  return (
    <Link href="/book" className={`inline-grid min-h-12 place-items-center rounded-xl px-5 text-center font-medium transition-colors ${LOOKS[look]} ${className}`}>
      {children}
    </Link>
  );
}
