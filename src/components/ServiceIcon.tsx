const PATHS: Record<string, string> = {
  manage: "M4 5h16v15H4zM4 10h16M8 3v4M16 3v4M8.5 15l2.5 2.5 4.5-5",
  brand: "M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z",
  listings: "M4 5h16v14H4zM4 14l4-4 4 4 3-3 5 5",
  ads: "M4 10v4h3l8 5V5L7 10zM18.5 9a4 4 0 010 6",
  business: "M4 21V5l8-2v18M12 8h8v13M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2",
  wholesale: "M6 3h9l4 4v6M6 3v18h6M15 3v4h4M9 10h6M9 14h3M14 18l2.5 2.5L21 16",
  setup: "M4 10l1.5-6h13L20 10M5 10v10h14V10M4 10h16M10 20v-5h4v5",
  stock: "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  account: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 8v5M12 16v.5",
  chart: "M4 4v16h16M8 15l3.500-4 3 2.500L20 7M16 7h4v4",
  chat: "M4 5h16v11h-9l-4 4v-4H4zM8.500 9h7M8.500 12.500h4",
  expand: "M12 9v6M9 12h6M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2",
};

export default function ServiceIcon({ id, className = "h-6 w-6" }: { id: string; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`flex-none ${className}`}><path d={PATHS[id]} pathLength="1" /></svg>;
}
