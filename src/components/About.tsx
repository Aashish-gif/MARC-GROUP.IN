import Image from "next/image";
import { site } from "@/lib/site";

export function About() {
  return (
    <section id="about" className="about" data-tone="night">
      <Image src="/hero/label.webp" alt="Close view of the Marc Group label stitched on a navy knit shoe" fill sizes="100vw" className="about-photo" />
      <div className="wrap about-words">
        <h2>Straight from our own godown</h2>
        <p>
          Marc Group is a wholesale footwear house in Bardoli, near Surat. We buy ready stock from the makers, hold it ourselves and supply shops with footwear for men, women and
          children.
        </p>
        <p>We trade as {site.firms.join(" and ")}.</p>
      </div>
    </section>
  );
}
