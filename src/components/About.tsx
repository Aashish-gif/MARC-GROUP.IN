"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/** Daylight: who we are, with one real pair standing across the words. */
export function About() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(
          q(".about-shoe img"),
          { xPercent: 26, rotation: 9 },
          { xPercent: -3, rotation: 0, ease: "none", scrollTrigger: { trigger: q(".about-shoe"), start: "top bottom", end: "center 45%", scrub: 0.6 } },
        );
        gsap.fromTo(
          q(".about-shoe i"),
          { opacity: 0.2, scaleX: 0.7, xPercent: 26 },
          { opacity: 1, scaleX: 1, xPercent: -3, ease: "none", scrollTrigger: { trigger: q(".about-shoe"), start: "top bottom", end: "center 45%", scrub: 0.6 } },
        );
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="about" className="about" data-tone="day">
      <div className="wrap">
        <h2 className="mega">We buy from the makers so you can buy by the set</h2>
        <div className="about-body">
          <div className="about-shoe" aria-hidden="true">
            <i />
            <Image src="/shoes/aisha-navy.webp" alt="" width={914} height={451} sizes="(min-width: 1024px) 62vw, 96vw" />
          </div>
          <div className="about-words">
            <p>
              Marc Group is a wholesale footwear house in Bardoli, near Surat. We trade as Marc Trading Company and New Marc Enterprise, and we supply shops with footwear for men,
              women and children.
            </p>
            <p>We hold the stock ourselves. When you order, it leaves from our own godown.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
