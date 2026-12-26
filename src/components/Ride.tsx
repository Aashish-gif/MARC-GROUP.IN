"use client";

import { useEffect, useRef, useState } from "react";
import { MOTION } from "@/lib/gsap";
import { SHOE, SIGN, SIGN_BOX } from "@/lib/logo";
import type { V3 } from "@/lib/ride/world";
import { scenes } from "@/lib/scenes";
import { whatsapp } from "@/lib/site";

/** Camera path along the road. `p` runs from the sign (0) to the shop door (1). */
type Key = { p: number; eye: V3; look: V3; x: number; tip: number };
const KEYS: Key[] = [
  { p: 0, eye: [0.1, 1.42, 5.7], look: [0.05, 1.18, 0], x: 0.36, tip: 4 },
  { p: 0.05, eye: [0.3, 1.4, 5.3], look: [0.35, 1.18, 0], x: 0.34, tip: 4.8 },
  { p: 0.12, eye: [3.4, 1.15, 2.1], look: [7.6, 1.05, 0], x: 0.12, tip: 10 },
  { p: 0.19, eye: [5.3, 1.35, 0.1], look: [10.5, 1.12, 0.05], x: 0.12, tip: 14 },
  { p: 0.29, eye: [9, 1.35, 0], look: [15, 1.0, 0.15], x: 0.16, tip: 17.4 },
  { p: 0.39, eye: [13.4, 1.32, -1.0], look: [17.9, 0.98, 0.45], x: 0.52, tip: 19.8 },
  { p: 0.47, eye: [13.9, 1.24, -1.12], look: [18, 0.98, 0.5], x: 0.52, tip: 20 },
  { p: 0.56, eye: [19.2, 1.5, -1.15], look: [24.7, 1.52, 0.95], x: 0.38, tip: 25.4 },
  { p: 0.63, eye: [19.8, 1.4, -1.35], look: [24.7, 1.52, 0.95], x: 0.38, tip: 25.8 },
  { p: 0.72, eye: [26.2, 1.55, -3.1], look: [31.5, 1.0, 1.5], x: 0.2, tip: 32 },
  { p: 0.79, eye: [27, 1.42, -3.1], look: [31.9, 1.0, 1.5], x: 0.2, tip: 33 },
  { p: 0.88, eye: [33.2, 1.45, -0.1], look: [42, 1.4, 0], x: 0.32, tip: 42.4 },
  { p: 0.925, eye: [35.2, 1.42, 0], look: [42, 1.42, 0], x: 0.2, tip: 43 },
  { p: 0.985, eye: [41.4, 1.1, 0], look: [43, 1.08, 0], x: 0, tip: 43 },
  { p: 1, eye: [41.5, 1.1, 0], look: [43, 1.08, 0], x: 0, tip: 43 },
];
/** Where the camera rests for each of the five steps, and what the step's button says. */
const STOPS = [0.25, 0.45, 0.61, 0.77, 0.89];
const TABS = ["Godown", "Set", "Phone", "Tempo", "Shop"];
const STAY = 5.2; // seconds on each step while it plays by itself

/** Smooth path through the stops that never overshoots one (monotone cubic). */
function smooth(ps: number[], vs: number[]) {
  const n = ps.length;
  const d = ps.slice(1).map((p, i) => (vs[i + 1] - vs[i]) / (p - ps[i]));
  const m = vs.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (p: number) => {
    let i = 0;
    while (i < n - 2 && p > ps[i + 1]) i++;
    const h = ps[i + 1] - ps[i];
    const t = Math.min(1, Math.max(0, (p - ps[i]) / h));
    const [t2, t3] = [t * t, t * t * t];
    return (2 * t3 - 3 * t2 + 1) * vs[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * vs[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const ps = KEYS.map((k) => k.p);
const along = (pick: (k: Key) => number) => smooth(ps, KEYS.map(pick));
const cam = {
  eye: [0, 1, 2].map((i) => along((k) => k.eye[i])),
  look: [0, 1, 2].map((i) => along((k) => k.look[i])),
  x: along((k) => k.x),
  tip: along((k) => k.tip),
};
const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function Ride() {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  // The drawing loop reads these without waiting for React.
  const trip = useRef({ at: 0, playing: true, clock: 0 });

  const go = (i: number) => {
    Object.assign(trip.current, { at: i, playing: false, clock: 0 });
    setAt(i);
    setPlaying(false);
  };
  const toggle = () => {
    const t = trip.current;
    t.playing = !t.playing;
    if (t.playing && t.at === STOPS.length - 1) {
      t.at = 0;
      setAt(0);
    }
    t.clock = 0;
    setPlaying(t.playing);
  };

  useEffect(() => {
    const el = root.current!;
    const flat = () => el.classList.add("flat");
    if (!matchMedia(MOTION).matches) return;

    let stop = () => {};
    let gone = false;
    const breathe = () => new Promise((f) => setTimeout(f, 60));
    const start = async () => {
      // Short steps with pauses, so taps and scrolling stay quick while the scene is prepared.
      const { createStage } = await import("@/lib/ride/gl");
      await breathe();
      if (gone) return;
      const canvas = document.createElement("canvas");
      let stage: ReturnType<typeof createStage> = null;
      stage = createStage(canvas, getComputedStyle(el).getPropertyValue("--font-display"), matchMedia("(pointer: coarse)").matches ? 9 : 14);
      if (!stage) return flat();
      const gl = stage;
      await gl.ready();
      if (gone) return gl.destroy();
      host.current!.append(canvas);

      const hero = el.querySelector<HTMLElement>(".hero-copy")!;
      const stops = [...el.querySelectorAll<HTMLElement>(".stop")];
      const tabs = el.querySelector<HTMLElement>(".tabs")!;
      const fill = [...tabs.querySelectorAll<HTMLElement>("i")];
      const touch = matchMedia("(pointer: coarse)").matches;
      let quality = Math.min(devicePixelRatio, touch ? 1.6 : 1.75);
      let [w, h] = [0, 0];
      const size = () => {
        w = host.current!.clientWidth;
        h = host.current!.clientHeight;
        gl.resize(Math.round(w * quality), Math.round(h * quality));
      };
      size();

      const where = () => {
        const r = el.getBoundingClientRect();
        return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      };
      let p = where() > 0.5 ? STOPS[0] : 0;
      let speed = 0;
      const kept = new Map<HTMLElement, string>(); // Last style written, so nothing is written twice.
      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const move = (e: PointerEvent) => {
        mouse.tx = (e.clientX / innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / innerHeight) * 2 - 1;
      };
      if (!touch) addEventListener("pointermove", move, { passive: true });

      let born = -1;
      let last = 0;
      let frame = 0;
      let seen = true;
      let slow = 0;
      let count = 0;
      let calm = false; // Weak graphics: draw only while something changes.
      let drawn = -1;

      const paint = (now: number) => {
        frame = requestAnimationFrame(paint);
        if (born < 0) born = now;
        const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
        last = now;
        const down = where();
        const t = trip.current;
        const riding = down > 0.55;
        if (!riding && t.at) {
          Object.assign(t, { at: 0, playing: true, clock: 0 });
          setAt(0);
          setPlaying(true);
        }
        if (riding && t.playing) {
          t.clock += dt;
          if (t.clock > STAY) {
            t.clock = 0;
            if (t.at < STOPS.length - 1) setAt(++t.at);
            if (t.at === STOPS.length - 1) {
              t.playing = false;
              setPlaying(false);
            }
          }
        }
        // Glide to the goal like a camera on rails: soft start, soft stop.
        const goal = riding ? STOPS[t.at] : STOPS[0] * step(0, 0.62, down);
        const ease = 2 / (riding ? 0.62 : 0.14);
        const pull = Math.exp(-ease * dt);
        const gap = p - goal;
        const push = (speed + ease * gap) * dt;
        speed = (speed - ease * push) * pull;
        p = goal + (gap + push) * pull;
        if (Math.abs(goal - p) < 0.00005 && Math.abs(speed) < 0.0005) p = goal;
        const age = p > 0.06 ? 9 : (now - born) / 1000;

        // Keep it fluid: lower the sharpness first, then stop idle drawing.
        slow += dt;
        if (++count === 40) {
          const ms = (slow / count) * 1000;
          if (ms > 21 && quality > 0.75) {
            quality = Math.max(0.75, quality * 0.78);
            size();
          } else if (ms > 34) calm = true;
          slow = count = 0;
        }
        // Photos load once the visitor sets off, or after a pause on the first view.
        if (down > 0.01 || now - born > 3500) gl.load();
        if (calm && age > 3.4 && drawn === p) return;
        drawn = p;

        mouse.x += (mouse.tx - mouse.x) * 0.05;
        mouse.y += (mouse.ty - mouse.y) * 0.05;
        const tall = w / h < 0.9;
        const eye = cam.eye.map((f) => f(p)) as V3;
        const look = cam.look.map((f) => f(p)) as V3;
        const sway = 1 - step(0.85, 1, p);
        eye[1] -= mouse.y * 0.08 * sway;
        const fx = look[0] - eye[0];
        const fz = look[2] - eye[2];
        const fl = Math.hypot(fx, fz);
        eye[0] += (-fz / fl) * mouse.x * 0.22 * sway;
        eye[2] += (fx / fl) * mouse.x * 0.22 * sway;

        const lit = Math.min(1, age / 2.5);
        const flick = age < 2.1 ? 0.62 : age < 2.18 ? 1.15 : age < 2.27 ? 0.35 : age < 2.36 ? 1.1 : age < 2.46 ? 0.55 : 1;
        gl.draw({
          eye,
          look,
          fov: tall ? 54 : 38,
          shift: tall ? [0, 0.3 * (1 - step(0.93, 1, p))] : [cam.x(p), 0.1 * (1 - step(0.06, 0.2, p))],
          sign: lit < 0.5 ? 2 * lit * lit : 1 - (2 - 2 * lit) ** 2 / 2,
          tip: cam.tip(p),
          power: flick,
          halo:
            p < 0.11
              ? { at: [0.1, 1.45, -0.4], size: 1.7, power: 0.3 * flick * Math.min(1, lit * 1.3) * (1 - step(0.05, 0.11, p)) }
              : { at: look, size: 2.1, power: 0.17 * step(0.11, 0.17, p) },
          night: 1 - step(0.93, 0.98, p),
          time: now / 1000,
        });

        const shade = (((tall ? 0.8 : 0.45) + (tall ? 0.2 : 0.55) * step(0.06, 0.16, p)) * (1 - step(0.9, 0.955, p))).toFixed(3);
        if (kept.get(el) !== shade) {
          kept.set(el, shade);
          el.style.setProperty("--shade", shade);
        }
        const show = (x: HTMLElement, o: number, dy: number) => {
          const key = `${o.toFixed(3)} ${dy.toFixed(1)}`;
          if (kept.get(x) === key) return;
          kept.set(x, key);
          x.style.opacity = o.toFixed(3);
          x.style.visibility = o < 0.01 ? "hidden" : "visible";
          x.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`;
        };
        const gone = step(0.08, 0.42, down);
        show(hero, 1 - gone, -28 * gone);
        const near = step(0.45, 0.62, down);
        stops.forEach((x, i) => {
          const o = near * (1 - step(0.025, 0.07, Math.abs(p - STOPS[i])));
          show(x, o, (p < STOPS[i] ? 24 : -24) * (1 - o));
        });
        show(tabs, near, 0);
        fill.forEach((x, i) => {
          const k = (i < t.at ? 1 : i > t.at ? 0 : t.playing ? t.clock / STAY : 1).toFixed(3);
          if (kept.get(x) === k) return;
          kept.set(x, k);
          x.style.transform = `scaleX(${k})`;
        });
      };
      const run = () => {
        cancelAnimationFrame(frame);
        if (seen && !document.hidden) {
          last = performance.now();
          slow = count = 0;
          frame = requestAnimationFrame(paint);
        }
      };
      const eyes = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        run();
      });
      eyes.observe(el);
      document.addEventListener("visibilitychange", run);
      const box = new ResizeObserver(() => {
        size();
        drawn = -1;
      });
      box.observe(host.current!);
      window.dispatchEvent(new Event("resize"));

      stop = () => {
        cancelAnimationFrame(frame);
        eyes.disconnect();
        box.disconnect();
        document.removeEventListener("visibilitychange", run);
        removeEventListener("pointermove", move);
        gl.destroy();
        canvas.remove();
        [hero, tabs, ...stops].forEach((x) => x.removeAttribute("style"));
      };
    };
    start().catch((err) => {
      console.warn(err);
      flat();
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);

  return (
    <section ref={root} id="top" className="ride" data-tone="night">
      <span id="how" className="ride-how" />
      <div className="ride-stage">
        <div ref={host} className="ride-canvas" aria-hidden="true" />
        <div className="ride-hero">
          <svg className="ride-sign" viewBox={SIGN_BOX} aria-hidden="true">
            {["halo", "edge", "wire"].map((l) => (
              <g key={l} className={l}>
                <path d={SIGN.line} />
                <path d={SIGN.ringTop} />
                <path d={SIGN.ringBottom} />
                {SHOE.map((n) => (
                  <path key={n} d={SIGN[n]} />
                ))}
              </g>
            ))}
          </svg>
          <div className="hero-copy">
            <h1>
              One line runs <br />
              from our godown <br />
              to your counter
            </h1>
            <div className="hero-side">
              <p>Marc Group supplies footwear to shops from Bardoli, Surat. See live stock and order by the set in one app.</p>
              <div className="mt-7 flex gap-3">
                <a href="#app" className="btn btn-lit">
                  Get the app
                </a>
                <a href={whatsapp("Hello Marc Group, I have a footwear shop and would like to order.")} className="btn btn-line" target="_blank" rel="noreferrer">
                  WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
        <h2 className="sr-only">How a pair reaches your shop</h2>
        <ol className="stops">
          {scenes.map((s) => (
            <li key={s.id} className="stop">
              <svg viewBox="0 30 1040 408" aria-hidden="true">
                {s.fill && <rect x={s.fill.x} y={s.fill.y} width={s.fill.w} height={s.fill.h} rx={s.fill.r} fill="#7a2200" />}
                {s.strokes.map((k, i) => (
                  <path key={i} className={k.thin ? "st st-thin" : "st"} d={k.d} />
                ))}
                {s.labels?.map((l) => (
                  <text key={l.t} x={l.x} y={l.y} fontSize={l.size} textAnchor={l.mid ? "middle" : "start"}>
                    {l.t}
                  </text>
                ))}
              </svg>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="tabs">
          <div role="group" aria-label="Steps">
            {TABS.map((t, i) => (
              <button key={t} type="button" aria-pressed={at === i} onClick={() => go(i)}>
                <span>
                  <i />
                </span>
                {t}
              </button>
            ))}
          </div>
          <button type="button" className="tabs-play" onClick={toggle}>
            {playing ? "Pause" : "Play"}
          </button>
        </div>
      </div>
    </section>
  );
}
