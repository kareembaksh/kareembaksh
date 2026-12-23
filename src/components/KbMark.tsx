/** The KB mark. "light" is for dark backgrounds. */
export default function KbMark({ light = false, className = "h-10 w-10" }: { light?: boolean; className?: string }) {
  return (
    <svg viewBox="197 201 640 640" aria-hidden="true" className={className}>
      <rect x="197" y="201" width="640" height="640" rx="120" fill={light ? "#fff" : "#102a43"} />
      <g fill={light ? "#102a43" : "#fff"}>
        <path d="M254 319H323V461L430 319H513L407 444L517 610H435L360 490L323 532V610H254Z" />
        <path fillRule="evenodd" d="M549 319H670C735 319 768 345 768 392C768 428 748 450 714 457C755 463 780 490 780 528C780 580 742 610 679 610H549ZM618 374V439H659C685 439 698 428 698 406C698 385 684 374 658 374ZM618 484V554H664C693 554 708 542 708 520C708 497 692 484 662 484Z" />
      </g>
      <rect x="372" y="678" width="290" height="58" fill="#2ec4a6" />
    </svg>
  );
}
