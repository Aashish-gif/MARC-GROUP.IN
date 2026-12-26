"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { shoes } from "@/lib/shoes";

const groups = ["All", "Men", "Women", "Kids"] as const;

/** A lookbook of real pairs. The backdrop takes its colour from the pair on show. */
export function Shelf({ count }: { count: number | null }) {
  const [now, setNow] = useState(0);
  const [was, setWas] = useState<number | null>(null);
  const [way, setWay] = useState(1);
  const [who, setWho] = useState<(typeof groups)[number]>("All");
  const strip = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const shoe = shoes[now];

  const pick = (i: number, dir = i > now ? 1 : -1) => {
    if (i === now) return;
    setWay(dir);
    setWas(now);
    setNow(i);
  };
  const filter = (g: (typeof groups)[number]) => {
    setWho(g);
    strip.current?.scrollTo({ left: 0, behavior: "smooth" });
    if (g !== "All" && shoe.who !== g) pick(shoes.findIndex((s) => s.who === g));
  };
  const step = (by: number) => {
    const list = shoes.map((s, i) => ({ s, i })).filter(({ s }) => who === "All" || s.who === who);
    const at = list.findIndex(({ i }) => i === now);
    pick(list[(at + by + list.length) % list.length].i, by);
  };
  const letGo = (x: number) => {
    if (grab.current === null) return;
    const moved = x - grab.current;
    grab.current = null;
    if (Math.abs(moved) > 40) step(moved < 0 ? 1 : -1);
  };

  const photo = (i: number, alt: string) => (
    <>
      <i />
      <Image
        src={`/shoes/${shoes[i].id}.webp`}
        alt={alt}
        width={shoes[i].w}
        height={shoes[i].h}
        sizes="(min-width: 1024px) 860px, 94vw"
        draggable={false}
        style={{ width: `${(shoes[i].scale ?? 1) * 100}%` }}
      />
    </>
  );

  return (
    <section id="footwear" className="shelf" data-tone="day" style={{ backgroundColor: shoe.field, "--way": way } as React.CSSProperties}>
      <div className="wrap shelf-head">
        <h2>On our shelves</h2>
        {count !== null && (
          <p>
            <strong className="font-semibold">{count.toLocaleString("en-IN")} articles</strong> are in stock right now. The number comes straight from our godown system. Here are
            eight of them.
          </p>
        )}
      </div>

      <div className="stand" onPointerDown={(e) => (grab.current = e.clientX)} onPointerUp={(e) => letGo(e.clientX)} onPointerCancel={() => (grab.current = null)}>
        <p key={shoe.big + now} className="big" aria-hidden="true" style={{ "--n": shoe.big.length } as React.CSSProperties}>
          {[...shoe.big].map((c, i) => (
            <span key={i} style={{ animationDelay: `${i * 35}ms` }}>
              {c}
            </span>
          ))}
        </p>
        {was !== null && (
          <div key={`out-${was}-${now}`} className="pair pair-out" aria-hidden="true">
            {photo(was, "")}
          </div>
        )}
        <div key={`in-${now}`} className={was === null ? "pair" : "pair pair-in"}>
          {photo(now, `${shoe.name}, ${shoe.colour.toLowerCase()} ${shoe.kind.toLowerCase()}`)}
        </div>
      </div>

      <div className="wrap shelf-foot">
        <div aria-live="polite" className="shelf-tag">
          <p className="font-display text-[clamp(27px,2.6vw,42px)] leading-[1.1]">{shoe.name}</p>
          <dl>
            <div>
              <dt>For</dt>
              <dd>{shoe.who}</dd>
            </div>
            <div>
              <dt>Style</dt>
              <dd>{shoe.kind}</dd>
            </div>
            <div>
              <dt>Colour</dt>
              <dd>{shoe.colour}</dd>
            </div>
            <div>
              <dt>Size set</dt>
              <dd>{shoe.sizes}</dd>
            </div>
          </dl>
        </div>
        <div className="stand-keys">
          <button type="button" className="btn btn-ink" onClick={() => step(-1)}>
            Previous
          </button>
          <button type="button" className="btn btn-ink" onClick={() => step(1)}>
            Next pair
          </button>
        </div>
      </div>

      <div className="wrap shelf-groups" role="group" aria-label="Show footwear for">
        {groups.map((g) => (
          <button key={g} type="button" aria-pressed={who === g} onClick={() => filter(g)}>
            {g}
          </button>
        ))}
      </div>
      <div ref={strip} className="strip">
        <ul>
          {shoes.map((s, i) => (
            <li key={s.id} data-dim={who !== "All" && s.who !== who}>
              <button type="button" aria-pressed={i === now} aria-label={`Show ${s.name}, ${s.colour.toLowerCase()}`} onClick={() => pick(i)}>
                <Image src={`/shoes/${s.id}.webp`} alt="" width={s.w} height={s.h} sizes="190px" style={{ width: `${(s.scale ?? 1) * 100}%` }} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
