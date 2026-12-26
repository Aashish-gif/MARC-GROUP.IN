"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { shoes } from "@/lib/shoes";
import { Arcs } from "./Mark";

const groups = ["All", "Men", "Women", "Kids"] as const;

/** Real pairs stand on the line. Pick one and it steps into the ring. */
export function Shelf({ count }: { count: number | null }) {
  const [now, setNow] = useState(0);
  const [was, setWas] = useState<number | null>(null);
  const [turn, setTurn] = useState(0);
  const [who, setWho] = useState<(typeof groups)[number]>("All");
  const strip = useRef<HTMLDivElement>(null);
  const shoe = shoes[now];

  const pick = (i: number) => {
    if (i === now) return;
    setWas(now);
    setNow(i);
    setTurn((t) => t + 180);
  };
  const filter = (g: (typeof groups)[number]) => {
    setWho(g);
    strip.current?.scrollTo({ left: 0, behavior: "smooth" });
    if (g !== "All" && shoe.who !== g) pick(shoes.findIndex((s) => s.who === g));
  };
  const step = (by: number) => {
    const list = shoes.map((s, i) => ({ s, i })).filter(({ s }) => who === "All" || s.who === who);
    const at = list.findIndex(({ i }) => i === now);
    pick(list[(at + by + list.length) % list.length].i);
  };

  return (
    <section id="footwear" className="shelf" data-tone="day">
      <div className="wrap shelf-top">
        <div className="shelf-words">
          <div>
            <h2>On our shelves</h2>
            {count !== null && (
              <p className="mt-5 max-w-[24em]">
                <strong className="font-semibold">{count.toLocaleString("en-IN")} articles</strong> are in stock right now. The number comes straight from our godown system. Here
                are a few of them.
              </p>
            )}
          </div>
          <div className="shelf-tag" aria-live="polite">
            <p className="font-display text-[clamp(26px,2.5vw,38px)] leading-[1.1]">{shoe.name}</p>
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
        </div>

        <div className="stand">
          <div className="stand-ring" style={{ transform: `rotate(${turn}deg)` }}>
            <Arcs className="h-full w-full overflow-visible text-marc" />
          </div>
          {was !== null && (
            <div key={`out-${was}-${turn}`} className="pair pair-out" data-toe={shoes[was].toe} aria-hidden="true">
              <Image
                src={`/shoes/${shoes[was].id}.webp`}
                alt=""
                width={shoes[was].w}
                height={shoes[was].h}
                sizes="(min-width: 1024px) 760px, 92vw"
                style={{ width: `${(shoes[was].scale ?? 1) * 100}%` }}
              />
            </div>
          )}
          <div key={`in-${now}`} className={was === null ? "pair" : "pair pair-in"} data-toe={shoe.toe}>
            <Image
              src={`/shoes/${shoe.id}.webp`}
              alt={`${shoe.name}, ${shoe.colour.toLowerCase()} ${shoe.kind.toLowerCase()}`}
              width={shoe.w}
              height={shoe.h}
              sizes="(min-width: 1024px) 760px, 92vw"
              style={{ width: `${(shoe.scale ?? 1) * 100}%` }}
            />
          </div>
          <div className="stand-keys">
            <button type="button" className="btn btn-day" onClick={() => step(-1)}>
              Previous
            </button>
            <button type="button" className="btn btn-day" onClick={() => step(1)}>
              Next pair
            </button>
          </div>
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
