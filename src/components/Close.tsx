"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { WORD, WORD_BOX } from "@/lib/logo";

/** The sign comes back on at the end of the day: the logo lettering in neon. */
export function NeonWord() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 88%", once: true } })
          .fromTo(q("defs path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.09, ease: "power2.inOut" })
          .fromTo(
            q(".halo"),
            { opacity: 0 },
            {
              keyframes: [
                { opacity: 0.4, duration: 0.06 },
                { opacity: 0.1, duration: 0.08 },
                { opacity: 0.42, duration: 0.4 },
              ],
            },
            "-=0.2",
          );
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="neon-word">
      <svg viewBox={WORD_BOX} role="img" aria-label="Marc Group">
        <defs>
          <g id="w-all">
            {WORD.map((d) => (
              <path key={d} d={d} pathLength={1} strokeDasharray="1 1" />
            ))}
          </g>
        </defs>
        {["halo", "edge", "burnt", "wire"].map((l) => (
          <use key={l} href="#w-all" className={l} />
        ))}
      </svg>
    </div>
  );
}
