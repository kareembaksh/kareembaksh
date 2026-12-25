/** The 50 stars sit in nine rows, six and five in turn */
const star = (cx: number, cy: number) =>
  "M" + Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? 1.18 : 3.08, a = (Math.PI / 5) * i;
    return `${(cx + r * Math.sin(a)).toFixed(2)} ${(cy - r * Math.cos(a)).toFixed(2)}`;
  }).join("L") + "Z";
const stars = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: row % 2 ? 5 : 6 }, (_, col) => star(6.33 * (row % 2 ? 2 * col + 2 : 2 * col + 1), 5.385 * (row + 1))).join("")
).join("");

export default function UsaFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 190 100" aria-hidden="true" className={className}>
      <path fill="#fff" d="M0 0h190v100H0z" />
      {[0, 2, 4, 6, 8, 10, 12].map(i => <rect key={i} y={(i * 100) / 13} width="190" height={100 / 13} fill="#b31942" />)}
      <path fill="#0a3161" d="M0 0h76v53.85H0z" />
      <path fill="#fff" d={stars} />
    </svg>
  );
}
