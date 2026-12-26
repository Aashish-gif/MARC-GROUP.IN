/** Pairs from the live catalogue. Only photos without another brand's logo are used here. */
export type Shoe = {
  id: string;
  name: string;
  colour: string;
  sizes: string;
  who: "Men" | "Women" | "Kids";
  kind: string;
  w: number;
  h: number;
  /** The way the toe points in the photo. */
  toe: "left" | "right";
  /** Relative size inside the ring. */
  scale?: number;
};

export const shoes: Shoe[] = [
  { id: "kusaka-navy", name: "Kusaka Slipon-105", colour: "Navy", sizes: "6 to 10", who: "Men", kind: "Slip-on", w: 953, h: 460, toe: "left" },
  { id: "sofia-garnet", name: "Spyn Sofia-01", colour: "Garnet", sizes: "5 to 8", who: "Women", kind: "Strap shoe", w: 934, h: 459, toe: "left" },
  { id: "ogyi-grey", name: "Ogyi-34", colour: "Grey", sizes: "40 to 45", who: "Men", kind: "Sneaker", w: 877, h: 450, toe: "left" },
  { id: "sundae-rust", name: "Maimne Sundae-05", colour: "Rust", sizes: "11 to 1", who: "Kids", kind: "Knit slip-on", w: 1227, h: 599, toe: "left" },
  { id: "huma-beige", name: "Gaurav Huma-867", colour: "Beige", sizes: "5 to 8", who: "Women", kind: "Slide", w: 1058, h: 930, toe: "left", scale: 0.74 },
  { id: "ogyi-brown", name: "Ogyi-37", colour: "Brown", sizes: "40 to 44", who: "Men", kind: "Sneaker", w: 893, h: 441, toe: "right" },
  { id: "aisha-mauve", name: "Spyn Aisha-02", colour: "Mauve", sizes: "2 to 4", who: "Women", kind: "Knit slip-on", w: 908, h: 451, toe: "left" },
  { id: "spy-blue", name: "Spyn SPY-08", colour: "Blue", sizes: "6 to 11", who: "Kids", kind: "Knit slip-on", w: 849, h: 376, toe: "left" },
];
