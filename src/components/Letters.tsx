/** Text whose letters come up one after another. Screen readers get the plain text. */
export default function Letters({ children }: { children: string }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="letters">
        {children.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 && " "}
            <span className="word">{[...word].map((c, i) => <i key={i} style={{ "--i": n++ } as React.CSSProperties}>{c}</i>)}</span>
          </span>
        ))}
      </span>
    </>
  );
}
