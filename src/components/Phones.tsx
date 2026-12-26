"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/** Two phones rise out of the lower edge as the section arrives. */
export function Phones({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const [back, front] = gsap.utils.toArray<HTMLElement>(".phone", root.current);
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 25%", scrub: true } })
          .from(back, { y: 210 }, 0)
          .from(front, { y: 110 }, 0);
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
