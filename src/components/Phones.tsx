"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/** The three phones start stacked and fan out as the section arrives. */
export function Phones({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const [left, mid, right] = gsap.utils.toArray<HTMLElement>(".phone", root.current);
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 90%", end: "center 55%", scrub: true } })
          .from(left, { xPercent: 62, rotation: 0, y: 40 }, 0)
          .from(right, { xPercent: -62, rotation: 0, y: 40 }, 0)
          .from(mid, { y: 90 }, 0);
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="phones">
      {children}
    </div>
  );
}
