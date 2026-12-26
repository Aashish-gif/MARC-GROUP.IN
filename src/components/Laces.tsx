"use client";

import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";

type Reason = readonly [title: string, text: string];
/** Two reasons to a crossing: one on each side of the lace. */
const reasons: Reason[][] = [
  [
    ["See the stock before you order", "The app shows how many pairs of each article are in the godown."],
    ["Order when the shop is quiet", "Send it at night after closing. Our office confirms it."],
  ],
  [
    ["One order fills the wall", "Sneakers, sandals, slippers and school shoes come from one place."],
    ["Ask in your own language", "Speak or type in Hindi, Gujarati, Marathi or English."],
  ],
];
const last: Reason = ["One clear account", "Every bill and every payment sits in one ledger that you can open at any time."];

/** Reasons to buy from us, laced together like a shoe and tied at the end. */
export function Laces() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const crosses = gsap.utils.toArray<SVGSVGElement>(".cross", root.current);
      // Redraw each crossing at its real size, so the lace keeps one thickness and round ends.
      const fit = () =>
        crosses.forEach((svg) => {
          const { clientWidth: w, clientHeight: h } = svg.parentElement!;
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          const bend = (from: number, to: number) => `M${from} 0C${from} ${h * 0.36} ${to} ${h * 0.64} ${to} ${h}`;
          svg.querySelector(".under")!.setAttribute("d", bend(w, 0));
          svg.querySelectorAll(".gap, .over").forEach((p) => p.setAttribute("d", bend(0, w)));
        });
      fit();
      ScrollTrigger.addEventListener("refreshInit", fit);

      gsap.matchMedia().add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>(".lace-row, .lace-bow", root.current).forEach((row) => {
          const bow = row.classList.contains("lace-bow");
          gsap.fromTo(
            row.querySelectorAll(".lace path"),
            { strokeDashoffset: 1.02 },
            { strokeDashoffset: 0, ease: "none", stagger: bow ? 0.18 : 0, scrollTrigger: { trigger: row, start: "top 74%", end: bow ? "bottom 80%" : "bottom 74%", scrub: true } },
          );
        });
      });
      return () => ScrollTrigger.removeEventListener("refreshInit", fit);
    },
    { scope: root },
  );

  return (
    <section ref={root} id="why" className="laces" data-tone="amber">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <pattern id="weave" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <rect width="7" height="7" fill="#fffaf3" />
          <path d="M0 1.2H7M0 4.7H7" stroke="#ecd6bd" strokeWidth="1.3" />
        </pattern>
      </svg>
      <div className="wrap">
        <h2>Why shops tie up with us</h2>
        <ul>
          {reasons.map((pair) => (
            <li key={pair[0][0]} className="lace-row">
              {pair.map(([title, text]) => (
                <div key={title} className="lace-words">
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
              <div className="lace" aria-hidden="true">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="cross">
                  <path className="under" pathLength={1} d="M100 0C96 34 4 66 0 100" />
                  <path className="gap" pathLength={1} d="M0 0C4 34 96 66 100 100" />
                  <path className="over" pathLength={1} d="M0 0C4 34 96 66 100 100" />
                </svg>
                <i />
                <i />
              </div>
            </li>
          ))}
        </ul>
        <div className="lace-bow" aria-hidden="true">
          <div className="lace">
            <svg viewBox="0 0 400 250">
              <path className="over" pathLength={1} d="M80 0C96 44 160 76 200 84C150 40 40 10 22 62C6 112 130 116 200 88" />
              <path className="over" pathLength={1} d="M320 0C304 44 240 76 200 84C250 40 360 10 378 62C394 112 270 116 200 88" />
              <path className="over" pathLength={1} d="M196 88C180 130 150 168 112 214" />
              <path className="over" pathLength={1} d="M204 88C220 130 250 168 288 214" />
              <path className="over" pathLength={1} d="M186 78Q200 68 214 78Q222 88 212 98Q200 106 188 98Q178 88 186 78" />
            </svg>
            <i />
            <i />
          </div>
        </div>
        <div className="lace-words lace-last">
          <h3>{last[0]}</h3>
          <p>{last[1]}</p>
        </div>
      </div>
    </section>
  );
}
