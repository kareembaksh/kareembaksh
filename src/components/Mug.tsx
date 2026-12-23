/** The sample product used in the illustrations */
export default function Mug({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 110" aria-hidden="true" className={className}>
      <path d="M84 34c28-6 30 42-2 38" fill="none" stroke="#b83d20" strokeWidth="9" />
      <path d="M16 20h70l-4 70q-1 9-10 9H30q-9 0-10-9z" fill="#ff6b4a" />
      <path d="M64 20h22l-4 70q-1 9-10 9H56q7-38 8-79z" fill="#dd5030" />
      <path d="M27 34l3 48" stroke="#ffb7a5" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="51" cy="20" rx="36" ry="8" fill="#fff" stroke="#b83d20" strokeWidth="3.5" />
    </svg>
  );
}
