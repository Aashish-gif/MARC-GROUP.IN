"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { shoes } from "@/lib/shoes";
import { whatsapp } from "@/lib/site";

/** Two lit shelves with every pair in view. The shelves switch on, then fill up. */
export function Wall({ count }: { count: number | null }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".wall-rows", start: "top 82%", once: true } })
          .from(".pair-tube", { scaleX: 0, duration: 0.5, stagger: 0.05, ease: "power2.out" }, 0)
          .from(".pair img", { y: -70, opacity: 0, duration: 0.55, stagger: 0.07, ease: "back.out(1.3)" }, 0.12);
      });
    },
    { scope: root },
  );
  return (
    <section ref={root} id="footwear" className="wall" data-tone="night">
      <div className="wrap wall-head">
        <h2>{count === null ? "On our shelves" : `${count.toLocaleString("en-IN")} articles in stock`}</h2>
        <p>
          {count === null ? "Eight pairs from our godown in Bardoli." : "That is today's count from our godown system. Here are eight of them."} Tap a pair to ask its price on
          WhatsApp.
        </p>
      </div>
      <ul className="wrap wall-rows">
        {shoes.map((s) => (
          <li key={s.id}>
            <a className="pair" href={whatsapp(`Hello Marc Group, please send me the price for ${s.name} (${s.colour}), size set ${s.sizes}.`)} target="_blank" rel="noreferrer">
              <span className="pair-photo">
                <Image
                  src={`/shoes/${s.id}.webp`}
                  alt={`${s.colour} ${s.kind}`}
                  width={760}
                  height={s.h}
                  sizes="(min-width: 1024px) 24vw, 46vw"
                  style={{ width: `${(s.scale ?? 1) * 100}%` }}
                />
              </span>
              <span className="pair-tube" />
              <strong>{s.name}</strong>
              <span className="pair-note">
                {s.who}, {s.sizes}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
