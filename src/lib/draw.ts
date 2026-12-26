type Pt = readonly [number, number];

/** Polyline with softened corners, so straight things still look drawn by one hand. */
export function poly(pts: Pt[], r = 8): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const dot = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / (l1 * l2 || 1);
    if (dot < -0.98 || dot > 0.98) {
      d += `L${b[0]} ${b[1]}`;
      continue;
    }
    const k = Math.min(r, l1 / 2, l2 / 2);
    const p = [b[0] - ((b[0] - a[0]) / l1) * k, b[1] - ((b[1] - a[1]) / l1) * k];
    const q = [b[0] + ((c[0] - b[0]) / l2) * k, b[1] + ((c[1] - b[1]) / l2) * k];
    d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${b[0]} ${b[1]} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  }
  const e = pts[pts.length - 1];
  return `${d}L${e[0]} ${e[1]}`;
}

const TILT = (-33.9 * Math.PI) / 180;

/** The logo's shoe set down flat: heel at x, sole on y, `len` long, toe to the right. */
export function flatShoe(paths: string[], x: number, y: number, len: number): string[] {
  const s = len / 1625;
  const turn = (px: number, py: number): Pt => [(px - 55) * Math.cos(TILT) - (py - 470) * Math.sin(TILT), (px - 55) * Math.sin(TILT) + (py - 470) * Math.cos(TILT)];
  const nums = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  let low = -Infinity;
  for (const d of paths) {
    const n = nums(d);
    for (let i = 0; i < n.length; i += 2) low = Math.max(low, turn(n[i], n[i + 1])[1]);
  }
  return paths.map((d) => {
    const n = nums(d);
    let out = "";
    for (let i = 0; i < n.length; i += 2) {
      const [a, b] = turn(n[i], n[i + 1]);
      out += `${i === 0 ? "M" : i === 2 ? "C" : " "}${(x + a * s).toFixed(1)} ${(y + (b - low) * s).toFixed(1)}`;
    }
    return out;
  });
}

/** A full circle that starts and ends at its lowest point, for wheels the line rolls through. */
export function wheel(cx: number, ground: number, r: number): string {
  const cy = ground - r;
  return `M${cx} ${ground}A${r} ${r} 0 1 1 ${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${ground}`;
}
