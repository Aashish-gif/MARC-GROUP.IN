import Image from "next/image";
import QRCode from "qrcode";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/url";
import { Arcs } from "./Mark";
import { Missing } from "./Missing";
import { Phones } from "./Phones";

const screens = [
  { src: "/app/speak.webp", alt: "Marc Group app listening to a question, with a tap and speak button" },
  { src: "/app/store.webp", alt: "Marc Group app store screen with price per pair and pairs in stock" },
  { src: "/app/login.webp", alt: "Marc Group app sign-in screen asking for a mobile number" },
];

export async function AppShow() {
  const base = siteUrl();
  const link = base ? `${base}/app` : null;
  const qr = link ? await QRCode.toString(link, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1E1A16", light: "#0000" } }) : null;

  return (
    <section id="app" className="app" data-tone="night">
      <div className="wrap app-grid">
        <Phones ring={<Arcs className="phones-ring text-marc" />}>
          {screens.map((s) => (
            <div key={s.src} className="phone">
              <Image src={s.src} alt={s.alt} width={706} height={1557} sizes="(min-width: 1024px) 290px, 56vw" />
            </div>
          ))}
        </Phones>
        <div className="app-words">
          <h2>The godown, in your pocket</h2>
          <p className="mt-5 max-w-[32em]">
            Browse every article, see how many pairs we hold, order in sets and open your account. Sign in with your mobile number. There is no password to remember.
          </p>

          <div className="get">
            <div className="get-ring">
              <Arcs className="absolute inset-0 h-full w-full overflow-visible text-marc" />
              {qr ? (
                <div className="get-qr" role="img" aria-label={`QR code that opens ${link}`} dangerouslySetInnerHTML={{ __html: qr }} />
              ) : (
                <div className="get-qr grid place-items-center text-center text-[15px] leading-snug">
                  <Missing>QR code appears once the domain is set</Missing>
                </div>
              )}
            </div>
            <div>
              <p className="font-semibold">Scan with your phone camera, or tap to download.</p>
              <a href="/app" className="btn btn-lit mt-4">
                Download for Android
              </a>
              <p className="mt-4 text-[15px] leading-normal text-glow/80">
                Version {site.app.version}, {site.app.size}. Android may ask you to allow the install the first time.
              </p>
              {link && (
                <p className="mt-2 text-[15px]">
                  Link to share:{" "}
                  <a href="/app" className="link-lit break-all">
                    {link.replace(/^https?:\/\//, "")}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
