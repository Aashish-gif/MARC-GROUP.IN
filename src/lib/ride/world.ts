import { strokes } from "./strokes";

/**
 * The night world, in metres: y is up, the floor is y = 0, and the road runs along +x.
 * Everything is neon tube (lines), dark lit surfaces (faces) and a few real photos (cards).
 */
export type V3 = [number, number, number];
export type Card = { src: string; at: number; light: number; corners: [V3, V3, V3, V3] };

const lines: number[] = [];
const faces: number[] = [];
const cards: Card[] = [];

export const LINE_FLOATS = 11;
export const FACE_FLOATS = 10;

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const len = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** One tube. It draws itself while the tip moves from `from` to `to`. */
function tube(a: V3, b: V3, from: number, to: number, r = 0.012, light = 1, kind = 1) {
  lines.push(...a, ...b, from, to, r, light, kind);
}

function path(pts: V3[], from: number, to: number, r = 0.012, light = 1, kind = 1) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += len(pts[i - 1], pts[i]);
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const next = run + len(pts[i - 1], pts[i]);
    tube(pts[i - 1], pts[i], from + ((to - from) * run) / total, from + ((to - from) * next) / total, r, light, kind);
    run = next;
  }
}

/** Flat surface from four corners (in order). `glow` above zero makes it shine by itself. */
function face(a: V3, b: V3, c: V3, d: V3, at: number, shade: number, glow = 0) {
  const w = len(a, b);
  const h = len(b, c);
  const put = (p: V3, u: number, v: number) => faces.push(...p, u * w, v * h, w, h, at, shade, glow);
  put(a, 0, 0);
  put(b, 1, 0);
  put(c, 1, 1);
  put(a, 0, 0);
  put(c, 1, 1);
  put(d, 0, 1);
}

/** Directions of something turned by `yaw`: along its width and along its depth. */
const turn = (yaw: number): { w: V3; d: V3 } => ({ w: [Math.cos(yaw), 0, Math.sin(yaw)], d: [-Math.sin(yaw), 0, Math.cos(yaw)] });

type Box = { c: V3; w: number; h: number; d: number; yaw?: number; at: number; light?: number; r?: number; lid?: boolean };

/** Box standing on c. */
function box({ c, w, h, d, yaw = 0, at, light = 1, r = 0.011, lid }: Box) {
  const t = turn(yaw);
  const p = (i: number, y: number, k: number) => add(add([c[0], c[1] + y, c[2]], t.w, (i * w) / 2), t.d, (k * d) / 2);
  const low = [p(-1, 0, -1), p(1, 0, -1), p(1, 0, 1), p(-1, 0, 1)];
  const top = [p(-1, h, -1), p(1, h, -1), p(1, h, 1), p(-1, h, 1)];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    tube(low[i], low[j], at, at + 0.5, r, light);
    tube(low[i], top[i], at + 0.3, at + 0.8, r, light);
    tube(top[i], top[j], at + 0.7, at + 1.2, r, light);
    face(low[i], low[j], top[j], top[i], at, i % 2 ? 0.5 : 0.8);
  }
  face(top[0], top[1], top[2], top[3], at, 1);
  if (lid) {
    const y = h * 0.72;
    const rim = [p(-1, y, -1), p(1, y, -1), p(1, y, 1), p(-1, y, 1)];
    for (let i = 0; i < 4; i++) tube(rim[i], rim[(i + 1) % 4], at + 0.9, at + 1.4, r * 0.7, light * 0.6);
  }
  return { front: (u: number, v: number) => add(p(u, v * h, 1), t.d, 0.012), p };
}

/** Same "random" numbers every time, so the godown never changes. */
function dice(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/* ---------- The sign ---------- */
const SIGN_Y = 1.5;
const onSign = (x: number, y: number): V3 => [(x - 724) / 1000, SIGN_Y - (y - 717) / 1000, 0];
const trace = (a: number[]) => Array.from({ length: a.length / 2 }, (_, i) => onSign(a[i * 2], a[i * 2 + 1]));

{
  const entry = trace(strokes.line);
  const drop: V3[] = [];
  const [p0, p1, p2, p3]: V3[] = [entry[entry.length - 1], [2.3, 1.55, 0], [2.6, 0.03, 0.1], [4.6, 0.03, 0]];
  for (let i = 1; i <= 26; i++) {
    const t = i / 26;
    const u = 1 - t;
    drop.push([0, 1, 2].map((k) => u ** 3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t ** 3 * p3[k]) as V3);
  }
  path([...entry, ...drop], -0.35, 0.95, 0.019, 1, 0);
  strokes.shoe.forEach((s, i) => path(trace(s), 0.3 + i * 0.02, 0.72 + i * 0.02, 0.018, 1, 0));
  strokes.ring.forEach((s, i) => path(trace(s), 0.5 + i * 0.08, 0.95 + i * 0.05, 0.02, 1, 0));
}

/* ---------- The road: one line along the floor, all the way into the shop ---------- */
export const DOOR = 42;
{
  const pts: V3[] = [];
  for (let x = 4.6; x <= DOOR + 0.6; x += 0.35) {
    const sway = Math.min(1, Math.max(0, (x - 13) / 3)) * Math.min(1, Math.max(0, (39 - x) / 4));
    pts.push([x, 0.03, Math.sin((x - 13) * 0.62) * 0.42 * sway]);
  }
  path(pts, 4.6, DOOR + 0.6, 0.02, 1.05);
}

/* ---------- Godown: an aisle of racks ---------- */
{
  const roll = dice(4242);
  const levels = [0.14, 1.0, 1.86];
  for (const side of [-1, 1]) {
    const inner = side * 1.3;
    const outer = side * 2.1;
    for (let i = 0; i <= 4; i++) {
      const x = 6 + i * 1.8;
      tube([x, 0, inner], [x, 2.85, inner], x - 0.6, x + 0.4, 0.016);
      tube([x, 0, outer], [x, 2.85, outer], x - 0.6, x + 0.4, 0.012, 0.4);
    }
    for (const y of [...levels, 2.72]) {
      tube([6, y, inner], [13.2, y, inner], 5.4, 12.8, 0.015);
      tube([6, y, outer], [13.2, y, outer], 5.4, 12.8, 0.01, 0.35);
      if (y < 2.7) face([6, y - 0.01, inner], [13.2, y - 0.01, inner], [13.2, y - 0.01, outer], [6, y - 0.01, outer], 6, 0.7);
      for (let i = 0; i < 4 && y < 2.7; i++) {
        let x = 6.12 + i * 1.8;
        while (x < 6 + (i + 1) * 1.8 - 0.42) {
          const w = Math.min(0.36 + roll() * 0.34, 6 + (i + 1) * 1.8 - 0.1 - x);
          box({ c: [x + w / 2, y, inner + side * 0.4], w, h: 0.3 + roll() * 0.36, d: 0.6, at: x - 0.4, light: 0.62, r: 0.009, lid: roll() > 0.45 });
          x += w + 0.07;
        }
      }
    }
  }
}

/* ---------- One set: five boxes, five sizes, and the pair itself ---------- */
{
  const yaw = Math.PI / 2 + 0.42;
  const c: V3 = [18.4, 0, 0.95];
  ["10", "9", "8", "7", "6"].forEach((size, i) => {
    const b = box({
      c: [c[0] + (i % 2) * 0.05, i * 0.43, c[2] - (i % 2) * 0.05],
      w: 1.35,
      h: 0.42,
      d: 0.85,
      yaw: yaw + [0, 0.05, -0.04, 0.06, -0.02][i],
      at: 14.4 + i * 0.35,
      r: 0.013,
      lid: true,
    });
    cards.push({ src: `text:${size}`, at: 16 + i * 0.35, light: 1, corners: [b.front(-0.86, 0.08), b.front(-0.42, 0.08), b.front(-0.42, 0.66), b.front(-0.86, 0.66)] });
  });
  const t = turn(yaw);
  const s: V3 = [17.2, 0, -0.12];
  const wide = 1.22;
  const high = (wide * 460) / 953;
  cards.push({
    src: "/shoes/kusaka-navy.webp",
    at: 16.4,
    light: 1,
    corners: [add(s, t.w, -wide / 2), add(s, t.w, wide / 2), add(add(s, t.w, wide / 2), [0, high, 0]), add(add(s, t.w, -wide / 2), [0, high, 0])],
  });
}

/* ---------- The phone ---------- */
{
  const t = turn(Math.PI / 2 + 0.36);
  const c: V3 = [24.7, 1.66, 0.95];
  const W = 1.42;
  const H = 2.98;
  const at = (u: number, v: number, k = 0): V3 => add(add(add(c, t.w, u), [0, v, 0]), t.d, k);
  const rim = (w: number, h: number, r: number, k: number) => {
    const pts: V3[] = [];
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].forEach(([sx, sy], q) => {
      for (let i = 0; i <= 6; i++) {
        const a = ((q + i / 6) * Math.PI) / 2;
        pts.push(at(sx * (w / 2 - r) + Math.cos(a) * r, sy * (h / 2 - r) + Math.sin(a) * r, k));
      }
    });
    return [...pts, pts[0]];
  };
  path(rim(W + 0.09, H + 0.09, 0.2, 0.07), 20.2, 22.4, 0.017);
  path(rim(W + 0.09, H + 0.09, 0.2, -0.07), 20.6, 22.8, 0.012, 0.45);
  face(at(-W / 2, -H / 2), at(W / 2, -H / 2), at(W / 2, H / 2), at(-W / 2, H / 2), 20.4, 0.4);
  cards.push({ src: "/app/store.webp", at: 22, light: 1.25, corners: [at(-W / 2, -H / 2, 0.05), at(W / 2, -H / 2, 0.05), at(W / 2, H / 2, 0.05), at(-W / 2, H / 2, 0.05)] });
}

/* ---------- The tempo ---------- */
{
  const X = 29.6;
  const Z = 1.75;
  const half = 0.82;
  const at = 26;
  box({ c: [X + 1.28, 0.52, Z], w: 2.56, h: 0.62, d: half * 2, at, r: 0.016 });
  const load: [number, number, number, number, number, number][] = [
    [0.42, 1.14, -0.35, 0.72, 0.5, 0.78],
    [1.2, 1.14, -0.34, 0.74, 0.62, 0.8],
    [2.02, 1.14, -0.36, 0.76, 0.46, 0.76],
    [0.5, 1.64, -0.3, 0.6, 0.42, 0.66],
    [2.0, 1.6, -0.32, 0.6, 0.5, 0.7],
    [0.8, 1.14, 0.42, 1.3, 0.55, 0.7],
    [2.0, 1.14, 0.42, 0.8, 0.7, 0.7],
  ];
  load.forEach(([x, y, z, w, h, d], i) => box({ c: [X + x, y, Z + z], w, h, d, at: at + 0.8 + i * 0.25, light: 0.75, lid: true }));
  const cab: [number, number][] = [
    [2.68, 0.42],
    [4.36, 0.42],
    [4.36, 0.95],
    [4.12, 1.12],
    [3.78, 1.95],
    [2.68, 1.95],
  ];
  const side = (z: number) => cab.map(([x, y]) => [X + x, y, z] as V3);
  const near = side(Z - half);
  const far = side(Z + half);
  path([...near, near[0]], at + 2, at + 3.6, 0.016);
  path([...far, far[0]], at + 2, at + 3.6, 0.012, 0.5);
  near.forEach((p, i) => tube(p, far[i], at + 2.4, at + 3.4, 0.013, 0.8));
  face(near[0], near[1], near[2], [X + 2.68, 0.95, Z - half], at + 2, 0.8);
  face([X + 2.68, 0.95, Z - half], near[2], near[3], [X + 2.68, 1.12, Z - half], at + 2, 0.8);
  face([X + 2.68, 1.12, Z - half], near[3], near[4], near[5], at + 2, 0.8);
  face(near[5], near[4], far[4], far[5], at + 2, 1);
  face(near[0], near[5], far[5], far[0], at + 2, 0.6);
  path(
    [
      [X + 3.0, 1.18, Z - half - 0.01],
      [X + 3.98, 1.18, Z - half - 0.01],
      [X + 3.7, 1.78, Z - half - 0.01],
      [X + 3.0, 1.78, Z - half - 0.01],
      [X + 3.0, 1.18, Z - half - 0.01],
    ],
    at + 2.8,
    at + 4,
    0.011,
    0.9,
  );
  for (const x of [0.72, 3.5])
    for (const z of [-half - 0.03, half + 0.03]) {
      const ring = (r: number) => Array.from({ length: 25 }, (_, i): V3 => [X + x + Math.cos((i / 24) * 6.2832) * r, 0.36 + Math.sin((i / 24) * 6.2832) * r, Z + z]);
      path(ring(0.35), at + 1, at + 2.4, 0.016, z < 0 ? 1 : 0.5);
      path(ring(0.14), at + 1.6, at + 2.6, 0.01, z < 0 ? 0.8 : 0.3);
      if (z < 0) face([X + x - 0.25, 0.11, Z + z + 0.01], [X + x + 0.25, 0.11, Z + z + 0.01], [X + x + 0.25, 0.61, Z + z + 0.01], [X + x - 0.25, 0.61, Z + z + 0.01], at + 1, 0.3);
    }
  // The name on the side reads right for someone standing by the road.
  const k = 2.1 / 1736;
  strokes.word.forEach((s, i) =>
    path(
      Array.from({ length: s.length / 2 }, (_, j): V3 => [X + 2.4 - s[j * 2] * k, 0.95 - s[j * 2 + 1] * k, Z - half - 0.015]),
      at + 2.4 + i * 0.1,
      at + 3.2 + i * 0.1,
      0.0085,
      1.1,
    ),
  );
}

/* ---------- Your shop, at the end of the road ---------- */
{
  const x = DOOR;
  const at = 35.2;
  const wall = (z0: number, z1: number, y0: number, y1: number, glow = 0, back = 0) =>
    face([x + back, y0, z0], [x + back, y0, z1], [x + back, y1, z1], [x + back, y1, z0], at, 0.75, glow);
  const frame = (z0: number, z1: number, y0: number, y1: number, r = 0.016, k = 0, light = 1) =>
    path(
      [
        [x + k, y0, z0],
        [x + k, y1, z0],
        [x + k, y1, z1],
        [x + k, y0, z1],
        [x + k, y0, z0],
      ],
      at + 1,
      at + 3,
      r,
      light,
    );
  wall(-3.3, -2.85, 0, 2.6);
  wall(2.85, 3.3, 0, 2.6);
  wall(-0.95, -0.62, 0, 2.6);
  wall(0.62, 0.95, 0, 2.6);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-2.85, -0.95] : [0.95, 2.85];
    wall(a, b, 0, 0.55);
    wall(a, b, 2.15, 2.6);
    wall(a, b, 0.55, 2.15, 0.16, 0.5);
    frame(a, b, 0.55, 2.15, 0.017, -0.01);
    tube([x + 0.3, 1.35, a], [x + 0.3, 1.35, b], at + 2, at + 3, 0.012, 0.8);
  }
  wall(-0.62, 0.62, 2.15, 2.6);
  wall(-0.62, 0.62, 0, 2.15, 1, 0.02);
  frame(-0.62, 0.62, 0, 2.15, 0.02, -0.02);
  frame(-3.3, 3.3, 0, 2.6, 0.018);
  // Striped awning with a scalloped edge
  const out = 0.95;
  face([x - 0.01, 2.62, -3.45], [x - 0.01, 2.62, 3.45], [x - out, 2.26, 3.45], [x - out, 2.26, -3.45], at, 0.9);
  tube([x - 0.01, 2.62, -3.45], [x - 0.01, 2.62, 3.45], at + 1, at + 3, 0.014);
  tube([x - out, 2.26, -3.45], [x - out, 2.26, 3.45], at + 1, at + 3, 0.016);
  for (let i = 0; i <= 12; i++) {
    const z = -3.45 + i * 0.575;
    tube([x - 0.01, 2.62, z], [x - out, 2.26, z], at + 1.5, at + 3, 0.011, 0.8);
    if (i < 12)
      path(
        Array.from({ length: 9 }, (_, j): V3 => [x - out, 2.26 - Math.sin((j / 8) * Math.PI) * 0.17, z + (j / 8) * 0.575]),
        at + 2,
        at + 3.4,
        0.014,
      );
  }
  // Name board
  face([x - 0.1, 2.72, -1.9], [x - 0.1, 2.72, 1.9], [x - 0.1, 3.42, 1.9], [x - 0.1, 3.42, -1.9], at, 0.6);
  path(
    [
      [x - 0.12, 2.72, -1.9],
      [x - 0.12, 3.42, -1.9],
      [x - 0.12, 3.42, 1.9],
      [x - 0.12, 2.72, 1.9],
      [x - 0.12, 2.72, -1.9],
    ],
    at + 1,
    at + 3,
    0.018,
  );
  cards.push({
    src: "text:Your shop",
    at: at + 2.4,
    light: 1.1,
    corners: [
      [x - 0.13, 2.78, -1.4],
      [x - 0.13, 2.78, 1.4],
      [x - 0.13, 3.36, 1.4],
      [x - 0.13, 3.36, -1.4],
    ],
  });
  // Real pairs in the windows
  const show: [string, number, number, number][] = [
    ["ogyi-grey", -2.36, 1.37, 450 / 877],
    ["sofia-garnet", -1.44, 1.37, 459 / 934],
    ["sundae-rust", -2.36, 0.57, 599 / 1227],
    ["ogyi-brown", -1.44, 0.57, 441 / 893],
    ["aisha-mauve", 1.44, 1.37, 451 / 908],
    ["kusaka-navy", 2.36, 1.37, 460 / 953],
    ["spy-blue", 1.44, 0.57, 376 / 849],
    ["aisha-navy", 2.36, 0.57, 451 / 914],
  ];
  for (const [id, z, y, k] of show) {
    const w = 0.4;
    cards.push({
      src: `/shoes/${id}.webp`,
      at: at + 2,
      light: 1,
      corners: [
        [x + 0.28, y, z - w],
        [x + 0.28, y, z + w],
        [x + 0.28, y + 2 * w * k, z + w],
        [x + 0.28, y + 2 * w * k, z - w],
      ],
    });
  }
}

export const world = { lines: new Float32Array(lines), faces: new Float32Array(faces), cards };
