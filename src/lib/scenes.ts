import { SIGN } from "./logo";
import { flatShoe, poly, wheel } from "./draw";

/** One stroke: its path, and the stretch of the scene (0 to 1040) over which the line draws it. */
export type Stroke = { d: string; a: number; b: number; thin?: boolean };
export type Label = { x: number; y: number; t: string; size: number; at: number; mid?: boolean };
export type Scene = {
  id: string;
  title: string;
  text: string;
  strokes: Stroke[];
  labels?: Label[];
  fill?: { x: number; y: number; w: number; h: number; r: number; at: number };
};

const G = 430; // the ground every scene shares, so the line never breaks
const fullShoe = [SIGN.outline, SIGN.midsole, SIGN.counter, SIGN.quarter, SIGN.eyestay, SIGN.toecap, SIGN.lace1, SIGN.lace2, SIGN.lace3];
const smallShoe = [SIGN.outline, SIGN.midsole];
const box = (x: number, y: number, w: number, h: number) =>
  poly(
    [
      [x, y + h],
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    6,
  );

/* 1. Racks of cartons, drawn shelf by shelf without lifting the line. */
const godown: Stroke[] = [
  {
    a: 0,
    b: 900,
    d: poly([
      [0, G],
      [210, G],
      [210, 318],
      [830, 318],
      [806, 318],
      [806, 246],
      [690, 246],
      [690, 318],
      [668, 318],
      [668, 222],
      [540, 222],
      [540, 318],
      [516, 318],
      [516, 258],
      [404, 258],
      [404, 318],
      [378, 318],
      [378, 234],
      [240, 234],
      [240, 318],
      [210, 318],
      [210, 206],
      [830, 206],
      [800, 206],
      [800, 128],
      [640, 128],
      [640, 206],
      [616, 206],
      [616, 152],
      [500, 152],
      [500, 206],
      [470, 206],
      [470, 120],
      [330, 120],
      [330, 206],
      [306, 206],
      [306, 146],
      [236, 146],
      [236, 206],
      [210, 206],
      [210, 78],
      [830, 78],
      [830, G],
      [800, G],
      [800, 350],
      [660, 350],
      [660, G],
      [636, G],
      [636, 372],
      [500, 372],
      [500, G],
      [470, G],
      [470, 342],
      [330, 342],
      [330, G],
      [306, G],
      [306, 366],
      [238, 366],
      [238, G],
    ]),
  },
  { a: 860, b: 1000, d: `M238 ${G}L1040 ${G}` },
  ...[
    [309, 234, 24],
    [604, 222, 26],
    [748, 246, 20],
    [400, 120, 24],
    [720, 128, 22],
    [558, 152, 16],
    [400, 342, 24],
    [730, 350, 22],
    [568, 372, 16],
  ].map(([x, y, h], i): Stroke => ({ a: 420 + i * 52, b: 520 + i * 52, d: `M${x} ${y}L${x} ${y + h}`, thin: true })),
];

/* 2. One size set: five boxes, 6 to 10, and the pair beside them. */
const setBoxes = [
  [246, 194],
  [256, 196],
  [240, 194],
  [262, 194],
  [248, 194],
].map(([x, w], i) => ({ x, w, y: G - 62 * (i + 1) }));
const theSet: Stroke[] = [
  { a: 0, b: 250, d: `M0 ${G}L246 ${G}` },
  ...setBoxes.map((b, i): Stroke => ({ a: 200 + i * 60, b: 330 + i * 60, d: box(b.x, b.y, b.w, 62) })),
  ...setBoxes.map((b, i): Stroke => ({ a: 300 + i * 60, b: 380 + i * 60, d: `M${b.x} ${b.y + 17}L${b.x + b.w} ${b.y + 17}`, thin: true })),
  { a: 240, b: 620, d: `M246 ${G}L540 ${G}` },
  ...flatShoe(fullShoe, 548, G, 330).map((d, i): Stroke => ({ a: 560 + i * 26, b: 830 + i * 18, d })),
  { a: 520, b: 1000, d: `M540 ${G}L1040 ${G}` },
];

/* 3. The order, on the phone. */
const phone: Stroke[] = [
  { a: 0, b: 420, d: `M0 ${G}L420 ${G}` },
  { a: 380, b: 760, d: `M420 ${G}L620 ${G}Q650 ${G} 650 400L650 74Q650 44 620 44L430 44Q400 44 400 74L400 400Q400 ${G} 430 ${G}` },
  { a: 520, b: 600, d: "M500 66L550 66", thin: true },
  { a: 540, b: 700, d: box(422, 92, 206, 34), thin: true },
  { a: 560, b: 720, d: box(422, 142, 97, 108), thin: true },
  { a: 580, b: 740, d: box(531, 142, 97, 108), thin: true },
  ...flatShoe(smallShoe, 434, 218, 74).map((d): Stroke => ({ a: 640, b: 780, d, thin: true })),
  ...flatShoe(smallShoe, 543, 218, 74).map((d): Stroke => ({ a: 660, b: 800, d, thin: true })),
  { a: 680, b: 780, d: "M422 274L560 274", thin: true },
  { a: 700, b: 800, d: "M422 298L516 298", thin: true },
  { a: 640, b: 1000, d: `M430 ${G}L1040 ${G}` },
];

/* 4. The small goods carrier every market street knows. */
const tempo: Stroke[] = [
  { a: 0, b: 330, d: `M0 ${G}L330 ${G}` },
  { a: 260, b: 460, d: wheel(330, G, 38) },
  { a: 330, b: 690, d: `M330 ${G}L712 ${G}` },
  { a: 600, b: 800, d: wheel(712, G, 38) },
  {
    a: 220,
    b: 820,
    d: "M278 372L196 372Q186 372 186 362L186 292L574 292L574 372M382 372L660 372M764 372L838 372Q848 372 848 362L848 322Q848 300 830 292L806 284L772 186Q766 170 748 170L600 170Q586 170 586 184L586 372",
  },
  { a: 260, b: 420, d: "M278 372A54 54 0 0 1 382 372" },
  { a: 640, b: 800, d: "M660 372A54 54 0 0 1 764 372" },
  { a: 640, b: 800, d: "M702 194L744 194Q750 194 752 200L782 284L702 284Z", thin: true },
  { a: 660, b: 790, d: "M684 186L684 320", thin: true },
  { a: 740, b: 830, d: "M820 318A11 11 0 1 1 819.9 318", thin: true },
  { a: 240, b: 420, d: box(206, 214, 112, 78) },
  { a: 320, b: 500, d: box(324, 198, 126, 94) },
  { a: 400, b: 560, d: box(456, 222, 106, 70) },
  { a: 300, b: 460, d: box(236, 146, 82, 68) },
  { a: 380, b: 540, d: box(470, 158, 78, 64) },
  { a: 300, b: 400, d: "M262 214L262 238", thin: true },
  { a: 400, b: 500, d: "M387 198L387 224", thin: true },
  { a: 460, b: 560, d: "M509 158L509 180", thin: true },
  { a: 690, b: 1000, d: `M712 ${G}L1040 ${G}` },
];

/* 5. The shop. */
const scallops = Array.from({ length: 8 }, () => "a36.5 30 0 0 1 -73 0").join("");
const shop: Stroke[] = [
  { a: 0, b: 300, d: `M0 ${G}L262 ${G}` },
  {
    a: 230,
    b: 640,
    d: poly(
      [
        [262, G],
        [262, 196],
        [232, 196],
        [272, 118],
        [776, 118],
        [816, 196],
        [786, 196],
        [786, G],
      ],
      6,
    ),
  },
  { a: 420, b: 760, d: `M816 196${scallops}` },
  {
    a: 360,
    b: 640,
    d: poly(
      [
        [330, 118],
        [330, 52],
        [718, 52],
        [718, 118],
      ],
      6,
    ),
  },
  { a: 420, b: 640, d: box(296, 246, 262, 146) },
  { a: 480, b: 640, d: "M296 318L558 318", thin: true },
  ...flatShoe(smallShoe, 316, 316, 100)
    .concat(flatShoe(smallShoe, 438, 316, 100), flatShoe(smallShoe, 316, 390, 100), flatShoe(smallShoe, 438, 390, 100))
    .map((d, i): Stroke => ({ a: 500 + i * 22, b: 660 + i * 22, d, thin: true })),
  {
    a: 600,
    b: 800,
    d: poly(
      [
        [600, G],
        [600, 246],
        [744, 246],
        [744, G],
      ],
      6,
    ),
  },
  { a: 720, b: 800, d: "M724 336L724 362", thin: true },
  { a: 240, b: 1000, d: `M262 ${G}L1040 ${G}` },
];

export const scenes: Scene[] = [
  { id: "godown", title: "Kept in our godown", text: "We buy ready stock from the makers and keep it in Bardoli, sorted by article, size and colour.", strokes: godown },
  {
    id: "set",
    title: "Sold by the set",
    text: "You buy a size run, such as 6 to 10, so the size your customer asks for is on the shelf.",
    strokes: theSet,
    labels: setBoxes.map((b, i) => ({ x: b.x + b.w - 34, y: b.y + 50, t: String(10 - i), size: 30, at: 380 + i * 60, mid: true })),
  },
  {
    id: "phone",
    title: "Ordered on your phone",
    text: "See how many pairs we hold, add your sets and send the order. Our office checks it and confirms.",
    strokes: phone,
    labels: [{ x: 525, y: 372, t: "Add to order", size: 25, at: 850, mid: true }],
    fill: { x: 422, y: 338, w: 206, h: 54, r: 14, at: 820 },
  },
  {
    id: "tempo",
    title: "Sent with its bill",
    text: "Goods leave the godown with a GST bill, and a copy reaches you on WhatsApp.",
    strokes: tempo,
    labels: [{ x: 482, y: 342, t: "Marc Group", size: 24, at: 640, mid: true }],
  },
  {
    id: "shop",
    title: "On your counter",
    text: "Your account stays open in the app: every bill, every payment, and what is still due.",
    strokes: shop,
    labels: [{ x: 524, y: 97, t: "Your shop", size: 38, at: 700, mid: true }],
  },
];
