/** Pairs from the live catalogue. Only photos without another brand's logo are used here. */
export type Shoe = { id: string; name: string; colour: string; who: "Men" | "Women" | "Kids"; sizes: string; kind: string; h: number; scale?: number };

/** Every photo is 760 wide. */
export const shoes: Shoe[] = [
  { id: "kusaka-navy", name: "Kusaka Slipon-105", colour: "Navy", who: "Men", sizes: "6 to 10", kind: "slip-on", h: 373 },
  { id: "sofia-garnet", name: "Spyn Sofia-01", colour: "Garnet", who: "Women", sizes: "5 to 8", kind: "strap shoe", h: 380 },
  { id: "ogyi-grey", name: "Ogyi-34", colour: "Grey", who: "Men", sizes: "40 to 45", kind: "sneaker", h: 397 },
  { id: "sundae-rust", name: "Maimne Sundae-05", colour: "Rust", who: "Kids", sizes: "11 to 1", kind: "knit slip-on", h: 376 },
  { id: "ogyi-brown", name: "Ogyi-37", colour: "Brown", who: "Men", sizes: "40 to 44", kind: "sneaker", h: 382 },
  { id: "aisha-mauve", name: "Spyn Aisha-02", colour: "Mauve", who: "Women", sizes: "2 to 4", kind: "knit slip-on", h: 384 },
  { id: "spy-blue", name: "Spyn SPY-08", colour: "Blue", who: "Kids", sizes: "6 to 11", kind: "knit slip-on", h: 344 },
  { id: "huma-beige", name: "Gaurav Huma-867", colour: "Beige", who: "Women", sizes: "5 to 8", kind: "slide", h: 669, scale: 0.72 },
];
