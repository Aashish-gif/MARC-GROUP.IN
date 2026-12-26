"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";
import { SHOE, SIGN, SIGN_BOX } from "@/lib/logo";
import { whatsapp } from "@/lib/site";

const LAYERS = ["halo", "edge", "burnt", "wire"] as const;

/** Night sign to daylight: the hero, and the first words about the company. */
export function Dawn() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const q = gsap.utils.selector(root);
        const sun = q(".sun")[0];
        const sign = q(".sign")[0];
        // The line is pulled through the shoe like a lace: hide it up to the heel.
        const lines = q(".ink-line") as unknown as SVGPathElement[];
        const line = lines[0];
        const total = line.getTotalLength();
        let [lo, hi] = [0, total];
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2;
          if (line.getPointAtLength(mid).x < 260) lo = mid;
          else hi = mid;
        }
        const heel = lo / total;
        const pull = { at: 0 };
        // Enough to cover the screen from anywhere inside it.
        const flood = () => (Math.hypot(innerWidth, innerHeight) * 1.05) / (sun.offsetWidth / 2);
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (t) => t.progress > 0.002 && root.current?.classList.add("lit"),
            },
          })
          .to(q(".hero-copy"), { yPercent: -14, autoAlpha: 0, duration: 0.17 }, 0.03)
          .fromTo(sun, { scale: 0 }, { scale: 1, duration: 0.22, ease: "power2.out" }, 0.12)
          .to(q(".is-shoe"), { opacity: 0, duration: 0.1 }, 0.2)
          .fromTo(q(".real"), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.2)
          .to(q(".halo, .burnt, .wire"), { opacity: 0, duration: 0.1 }, 0.36)
          .to(sun, { scale: flood, duration: 0.3, ease: "power2.in" }, 0.38)
          .fromTo(q(".real"), { rotation: 34, scale: 1 }, { rotation: 0, scale: 1.34, duration: 0.32, ease: "power2.inOut" }, 0.38)
          .to(pull, { at: heel, duration: 0.3, ease: "power1.inOut", onUpdate: () => lines.forEach((l) => (l.style.strokeDashoffset = String(-pull.at))) }, 0.36)
          .to(sign, { x: () => `+=${innerWidth >= 1024 ? innerWidth * 0.07 : 0}`, duration: 0.32, ease: "power2.inOut" }, 0.38)
          .to(q(".ring-turn"), { rotation: 32, transformOrigin: "46.8% 49.9%", duration: 0.32, ease: "power2.inOut" }, 0.38)
          .fromTo(q(".about-copy > *"), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.16, stagger: 0.05, ease: "power2.out" }, 0.56)
          .to({}, { duration: 0.12 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="dawn" data-tone="night">
      <div className="dawn-stage">
        <div className="night" />
        <div className="sign">
          <div className="sun" />
          <svg className="neon" viewBox={SIGN_BOX} aria-hidden="true">
            <defs>
              <g id="n-shoe">
                {SHOE.map((n) => (
                  <path key={n} className="ink ink-shoe" pathLength={1} d={SIGN[n]} />
                ))}
              </g>
              <g id="n-ring">
                <path className="ink ink-ring" pathLength={1} d={SIGN.ringTop} />
                <path className="ink ink-ring" pathLength={1} d={SIGN.ringBottom} />
              </g>
            </defs>
            {LAYERS.map((l) => (
              <g key={l} className={l}>
                <path className="ink ink-line" pathLength={1} d={SIGN.line} />
                <g className="ring-turn">
                  <use href="#n-ring" />
                </g>
                <use href="#n-shoe" className="is-shoe" />
              </g>
            ))}
          </svg>
          <div className="real" aria-hidden="true">
            <Image src="/shoes/aisha-navy.webp" alt="" width={914} height={451} sizes="(min-width: 1024px) 640px, 80vw" loading="eager" />
          </div>
        </div>

        <div className="hero-copy">
          <h1>One line runs from our godown to your counter</h1>
          <div>
            <p>Marc Group supplies footwear to shops from Bardoli, Surat. See live stock and order by the set in one app.</p>
            <div className="mt-6 flex gap-3">
              <a href="#app" className="btn btn-lit">
                Get the app
              </a>
              <a href={whatsapp("Hello Marc Group, I have a footwear shop and would like to order.")} className="btn btn-line" target="_blank" rel="noreferrer">
                WhatsApp us
              </a>
            </div>
          </div>
        </div>

        <div className="about-copy" id="about">
          <h2>We buy from the makers so you can buy by the set</h2>
          <p>
            Marc Group is a wholesale footwear house in Bardoli, near Surat. We trade as Marc Trading Company and New Marc Enterprise, and we supply shops with footwear for men,
            women and children.
          </p>
          <p>We hold the stock ourselves. When you order, it leaves from our own godown.</p>
        </div>
      </div>
    </section>
  );
}
