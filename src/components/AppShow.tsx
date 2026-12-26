import Image from "next/image";
import QRCode from "qrcode";
import { site } from "@/lib/site";
import { siteUrl } from "@/lib/url";
import { Missing } from "./Missing";
import { Phones } from "./Phones";

const steps = [
  ["See what is in stock", "Every article shows how many pairs we hold."],
  ["Order by the set", "Pick a size run, such as 6 to 10, and send it at any hour. Our office confirms it."],
  ["Get it with its bill", "Goods leave with a GST bill, and your account stays open in the app."],
] as const;

export async function AppShow() {
  const base = siteUrl();
  const link = base ? `${base}/app` : null;
  const qr = link ? await QRCode.toString(link, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#0000" } }) : null;

  return (
    <section id="app" className="app" data-tone="amber">
      <div className="wrap app-grid">
        <div className="app-words">
          <h2>Order from your counter</h2>
          <ol>
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Phones>
          <div className="phone">
            <Image
              src="/app/speak.webp"
              alt="Marc Group app listening to a question, with a tap and speak button"
              width={706}
              height={1557}
              sizes="(min-width: 1024px) 270px, 46vw"
            />
          </div>
          <div className="phone">
            <Image
              src="/app/store.webp"
              alt="Marc Group app store screen with price per pair and pairs in stock"
              width={706}
              height={1557}
              sizes="(min-width: 1024px) 330px, 56vw"
            />
          </div>
        </Phones>
        <div className="get">
          {qr ? (
            <div className="get-qr" role="img" aria-label={`QR code that opens ${link}`} dangerouslySetInnerHTML={{ __html: qr }} />
          ) : (
            <div className="get-qr grid place-items-center text-center text-[15px] leading-snug">
              <Missing>QR code appears once the domain is set</Missing>
            </div>
          )}
          <p className="get-scan">Scan with your phone camera</p>
          <a href="/app" className="btn btn-ink">
            Download for Android
          </a>
          <p className="get-note">
            Version {site.app.version}, {site.app.size}. Android may ask you to allow the install.
          </p>
          {link && (
            <p className="get-note">
              Link to share:{" "}
              <a href="/app" className="font-semibold break-all underline underline-offset-4">
                {link.replace(/^https?:\/\//, "")}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
