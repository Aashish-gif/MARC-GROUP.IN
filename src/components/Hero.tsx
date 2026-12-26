"use client";

import { useEffect, useRef } from "react";
import { whatsapp } from "@/lib/site";

const ease = (a: number, b: number, t: number) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** A tube that catches, drops out twice, then holds. */
const flicker = (t: number) => (t < 0.1 ? 0.7 : t < 0.17 ? 0.08 : t < 0.27 ? 0.95 : t < 0.33 ? 0.25 : 1);
const PAD = 0.05; // Empty border around the shoe inside its picture, as a share of the shoe's width.

/** The ring lights up, a neon line draws the shoe, and the line becomes the real pair. */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const canvas = el.querySelector("canvas")!;
    const spot = el.querySelector<HTMLElement>(".hero-spot")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    let stop = () => {};

    const start = async () => {
      const { lightUp } = await import("@/lib/lit");
      if (gone) return;
      const small = innerWidth < 700;
      const scene = await lightUp(canvas, `/hero/shoe${small ? "-s" : ""}.webp`, "/hero/map.webp");
      if (!scene) return void el.classList.add("flat");
      if (gone) return scene.destroy();

      let density = Math.min(devicePixelRatio, small ? 1.75 : 1.5);
      let place = { c: [0, 0] as [number, number], r: 1, floor: 0, box: [0, 0, 1, 1] as [number, number, number, number] };
      const measure = () => {
        const b = canvas.getBoundingClientRect();
        const s = spot.getBoundingClientRect();
        // The spot is the shoe itself: its width, standing on its lower edge.
        const floor = s.bottom - b.top;
        // As big as it can be without running behind the menu.
        const r = Math.min(s.width * 0.352, (floor - 80) / 2.06);
        const pad = s.width * PAD;
        const w = s.width + pad * 2;
        const h = s.height + pad * 2;
        place = { r, floor, c: [s.left - b.left + s.width / 2, floor - r * 1.03], box: [s.left - b.left - pad, floor - s.height - pad * 0.86, w, h] };
        scene.size(b.width, b.height, density);
      };
      measure();

      const aim = { x: -0.35, y: -0.95, until: 0 };
      const ptr: [number, number] = [-0.35, -0.95];
      let t = 0; // Since the ring was switched on.
      let shoe = -1; // Since the shoe's picture arrived.
      let raf = 0;
      let last = 0;
      let slow = 0;
      scene.ready.then(
        () => (shoe = 0),
        () => el.classList.add("flat"),
      );

      const paint = () => {
        const s = Math.max(0, shoe);
        const line = ease(0, 1.35, s);
        const lit = ease(1.25, 2.3, s);
        scene.draw({
          ...place,
          ptr,
          t,
          ring: ease(0, 0.9, t),
          pow: flicker(t),
          line: line * 1.1 - 0.04,
          lineOn: shoe < 0 ? 0 : 1 - ease(1.5, 2.6, s),
          lit,
          hot: -2.4 + t * 0.55,
        });
      };
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const gap = (now - last) / 1000;
        last = now;
        const dt = Math.min(gap, 0.05);
        t += dt;
        if (shoe >= 0 && t > 0.75) shoe += dt;
        // With nobody steering, the light wanders over the shoe by itself.
        if (now > aim.until) {
          aim.x = Math.sin(t * 0.42 - 0.6) * 0.95;
          aim.y = -0.62 + Math.cos(t * 0.31) * 0.42;
        }
        const k = 1 - Math.exp(-dt * 4.5);
        ptr[0] += (aim.x - ptr[0]) * k;
        ptr[1] += (aim.y - ptr[1]) * k;
        paint();
        // Slow graphics chip: fewer pixels instead of fewer frames.
        slow = gap > 0.024 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 14 && density > 0.75) {
          density *= 0.8;
          slow = 0;
          measure();
        }
      };

      el.classList.add("on");
      const resize = new ResizeObserver(() => {
        measure();
        if (still) paint();
      });
      resize.observe(canvas);
      if (still) {
        t = 9;
        scene.ready.then(() => {
          shoe = 9;
          paint();
        });
        stop = () => (resize.disconnect(), scene.destroy());
        return;
      }
      const steer = (e: PointerEvent) => {
        const b = canvas.getBoundingClientRect();
        aim.x = Math.max(-1.6, Math.min(1.6, (e.clientX - b.left - place.c[0]) / place.r));
        aim.y = Math.max(-1.3, Math.min(0.9, (e.clientY - b.top - place.c[1]) / place.r));
        aim.until = performance.now() + 2600;
      };
      el.addEventListener("pointermove", steer, { passive: true });
      const near = new IntersectionObserver(([x]) => {
        cancelAnimationFrame(raf);
        if (!x.isIntersecting) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      });
      near.observe(el);
      stop = () => {
        cancelAnimationFrame(raf);
        near.disconnect();
        resize.disconnect();
        el.removeEventListener("pointermove", steer);
        scene.destroy();
      };
    };
    const go = setTimeout(() => start().catch(() => el.classList.add("flat")), 60);
    return () => {
      gone = true;
      clearTimeout(go);
      stop();
    };
  }, []);

  return (
    <section ref={root} id="top" className="hero" data-tone="night">
      <h1>
        <span>Fill your</span> <span>shelves</span>
      </h1>
      <div className="hero-spot">
        {/* eslint-disable-next-line @next/next/no-img-element -- only seen without WebGL or scripts */}
        <img src="/shoes/kusaka-navy.webp" alt="Navy Kusaka slip-on with a Marc Group label, inside the ring of the Marc Group logo" width={760} height={373} loading="lazy" />
      </div>
      <canvas aria-hidden="true" />
      <div className="hero-copy">
        <p>Marc Group supplies footwear to shops from its own godown in Bardoli, Surat. See live stock and order by the set in one app.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#app" className="btn btn-lit">
            Get the app
          </a>
          <a href={whatsapp("Hello Marc Group, I have a footwear shop and would like to order.")} className="btn btn-line" target="_blank" rel="noreferrer">
            WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
