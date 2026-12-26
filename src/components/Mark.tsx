import { SHOE, SIGN, SIGN_BOX, WORD, WORD_BOX } from "@/lib/logo";

/** Logo shoe and ring as plain lines, coloured by the text around it. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="-700 -460 3040 2360" className={className} fill="none" stroke="currentColor" strokeWidth={54} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={SIGN.ringTop} />
      <path d={SIGN.ringBottom} />
      <path d="M-594 694C-585 682 -564 645 -540 622C-516 599 -482 573 -450 556C-418 539 -384 528 -346 520C-308 512 -267 507 -222 508C-177 509 -126 517 -76 524C-26 531 36 544 75 552" />
      <path d="M975 495C993 483 1011 476 1030 470C1049 464 1068 463 1090 461C1112 459 1133 457 1160 458C1187 459 1210 459 1250 468C1290 477 1348 495 1400 512C1452 529 1510 550 1560 568C1610 586 1655 606 1700 622C1745 638 1786 655 1828 664C1870 673 1911 678 1952 676C1993 674 2038 667 2076 654C2114 641 2152 618 2180 596C2208 574 2235 534 2246 522" />
      {SHOE.map((n) => (
        <path key={n} d={SIGN[n]} />
      ))}
    </svg>
  );
}

export function Word({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={WORD_BOX}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={15}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {WORD.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Two arcs of the logo's ring, on a 200 by 200 box. */
export function Arcs({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" aria-hidden="true">
      <path d="M22 47A94 94 0 0 1 188 68" />
      <path d="M190 128A94 94 0 0 1 27 159" />
    </svg>
  );
}

export { SIGN_BOX };
