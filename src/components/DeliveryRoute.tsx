const STOPS = [
  { title: "You order", text: "Pay securely with Stripe. Shipping is free on every order." },
  { title: "We pack it", text: "1–3 business days, then we email your tracking number." },
  { title: "It arrives", text: "7–15 business days with standard shipping, in all 50 states." },
];

/** The parcel drives along the route as the section scrolls past. */
export default function DeliveryRoute() {
  return (
    <div>
      <div aria-hidden="true" className="relative mr-14 h-16">
        <div className="absolute inset-x-0 bottom-0 h-1 -mr-14 rounded bg-zinc-700" />
        <div className="route absolute inset-x-0 bottom-0 h-1 -mr-14 origin-left rounded bg-rose-500" />
        <svg viewBox="0 0 56 44" className="parcel absolute bottom-1 left-full h-11 w-14">
          <path d="M2 8h34v28H2z" fill="#d91c47" /><path d="M2 8h34v6H2z" fill="#f0476d" /><path d="M15 8h8v12l-4-3-4 3z" fill="#fff" />
          <path d="M36 16h10l8 10v10H36z" fill="#fff" /><path d="M40 20h5l5 7H40z" fill="#18181b" />
          <circle cx="13" cy="37" r="6" fill="#52525b" /><circle cx="13" cy="37" r="2.4" fill="#fff" /><circle cx="44" cy="37" r="6" fill="#52525b" /><circle cx="44" cy="37" r="2.4" fill="#fff" />
        </svg>
      </div>
      <ol className="mt-8 grid gap-8 md:grid-cols-3">
        {STOPS.map(s => (
          <li key={s.title}>
            <h3 className="text-2xl font-bold">{s.title}</h3>
            <p className="mt-2 max-w-xs text-zinc-300">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
