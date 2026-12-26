import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { siteUrl } from "@/lib/url";
import "./globals.css";

// One family, two voices: extra wide and heavy for headings, normal width for reading.
const face = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const title = "Marc Group | Wholesale footwear in Bardoli, Surat";
const description =
  "Marc Group supplies shops with footwear for men, women and children from its own godown in Bardoli, Surat. See live stock, order by the set and keep your account in the Marc Group app.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl() ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_IN", siteName: "Marc Group" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={face.variable}>
      <body>{children}</body>
    </html>
  );
}
