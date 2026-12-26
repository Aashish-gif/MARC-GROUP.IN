"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/** The three phones start stacked and fan out as the section arrives. */
export function Phones({ children, ring }: { children: React.ReactNode; ring: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const [left, mid, right] = gsap.utils.toArray<HTMLElement>(".phone", root.current);
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top 90%", end: "center 55%", scrub: true } })
          .from(left, { xPercent: 70, rotationY: 0, rotationZ: 0, y: 60 }, 0)
          .from(right, { xPercent: -70, rotationY: 0, rotationZ: 0, y: 60 }, 0)
          .from(mid, { y: 110 }, 0)
          .from(".phones-ring", { rotation: -70, scale: 0.8, opacity: 0 }, 0);
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="phones">
      {ring}
      {children}
    </div>
  );
}
