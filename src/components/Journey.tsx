"use client";

import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scenes } from "@/lib/scenes";

const UNITS = 1040;

/** The line draws an order from godown to shop. Sideways on wide screens, scene by scene on phones. */
export function Journey() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const views = gsap.utils.toArray<HTMLElement>(".scene", root.current).map((el) => ({
        el,
        strokes: [...el.querySelectorAll<SVGPathElement>("[data-a]")].map((p) => ({ p, a: Number(p.dataset.a), b: Number(p.dataset.b), last: -1 })),
        marks: [...el.querySelectorAll<SVGElement>("[data-at]")].map((m) => ({ m, at: Number(m.dataset.at) })),
      }));

      // Draw one scene up to `tip`, measured in the scene's own units.
      const draw = (v: (typeof views)[number], tip: number) => {
        for (const s of v.strokes) {
          const k = Math.min(1, Math.max(0, (tip - s.a) / (s.b - s.a)));
          if (k === s.last) continue;
          s.last = k;
          s.p.style.strokeDashoffset = String(1 - k);
          s.p.style.visibility = k === 0 ? "hidden" : "visible";
        }
        for (const { m, at } of v.marks) m.classList.toggle("on", tip > at);
      };

      mm.add(`${MOTION} and (min-width: 1024px)`, () => {
        const track = root.current!.querySelector<HTMLElement>(".track")!;
        const run = () => track.scrollWidth - innerWidth;
        const place = () => {
          const r = root.current!.getBoundingClientRect();
          const into = Math.min(1, Math.max(0, (innerHeight - r.top) / innerHeight));
          const along = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
          const x = along * run();
          track.style.transform = `translate3d(${-x}px,0,0)`;
          const tip = x + innerWidth * (0.8 * into + 0.24 * along);
          for (const v of views) draw(v, ((tip - v.el.offsetLeft) / v.el.offsetWidth) * UNITS);
        };
        const size = () => (root.current!.style.height = `${run() + innerHeight}px`);
        size();
        ScrollTrigger.addEventListener("refreshInit", size);
        const st = ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onUpdate: place, onRefresh: place });
        place();
        return () => {
          ScrollTrigger.removeEventListener("refreshInit", size);
          st.kill();
          root.current!.style.height = "";
          track.style.transform = "";
        };
      });

      mm.add(`${MOTION} and (max-width: 1023px)`, () => {
        const list = views.map((v) => {
          const svg = v.el.querySelector("svg")!;
          const go = (t: ScrollTrigger) => draw(v, t.progress * UNITS * 1.02);
          return ScrollTrigger.create({ trigger: svg, start: "top 88%", end: "bottom 52%", onUpdate: go, onRefresh: go });
        });
        return () => list.forEach((t) => t.kill());
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how" className="journey" data-tone="day">
      <div className="journey-stage">
        <h2 className="journey-title">
          How a pair <br className="hidden lg:block" />
          reaches your shop
        </h2>
        <ol className="track">
          {scenes.map((s) => (
            <li key={s.id} className="scene">
              <svg viewBox="0 30 1040 408" aria-hidden="true">
                {s.fill && <rect className="mark" data-at={s.fill.at} x={s.fill.x} y={s.fill.y} width={s.fill.w} height={s.fill.h} rx={s.fill.r} fill="#FFC21E" />}
                {s.strokes.map((k, i) => (
                  <path key={i} className={k.thin ? "st st-thin" : "st"} pathLength={1} d={k.d} data-a={k.a} data-b={k.b} />
                ))}
                {s.labels?.map((l) => (
                  <text key={l.t} className="mark" data-at={l.at} x={l.x} y={l.y} fontSize={l.size} textAnchor={l.mid ? "middle" : "start"}>
                    {l.t}
                  </text>
                ))}
              </svg>
              <div className="scene-copy">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
