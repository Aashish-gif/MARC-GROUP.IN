import { AppShow } from "@/components/AppShow";
import { NeonWord } from "@/components/Close";
import { Dawn } from "@/components/Dawn";
import { Enquiry } from "@/components/Enquiry";
import { Header } from "@/components/Header";
import { Journey } from "@/components/Journey";
import { Laces } from "@/components/Laces";
import { Missing } from "@/components/Missing";
import { Shelf } from "@/components/Shelf";
import { Smooth } from "@/components/Smooth";
import { articlesInStock } from "@/lib/catalogue";
import { maps, prettyPhone, site, tel, whatsapp } from "@/lib/site";

export default async function Home() {
  const count = await articlesInStock();
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Smooth />
      <Header />
      <main id="main">
        <Dawn />
        <Journey />
        <Shelf count={count} />
        <Laces />
        <AppShow />
        <section id="contact" className="contact" data-tone="night">
          <div className="wrap contact-grid">
            <div>
              <h2>Tell us what your shop needs</h2>
              <p className="mt-6 max-w-[27em]">Leave your details and we will call you back. If you would rather talk now, call or message us.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={tel} className="btn btn-line">
                  Call {prettyPhone(site.phone)}
                </a>
                <a href={whatsapp("Hello Marc Group, I have a footwear shop and would like to order.")} className="btn btn-line" target="_blank" rel="noreferrer">
                  WhatsApp us
                </a>
              </div>
            </div>
            <Enquiry />
          </div>
        </section>
      </main>
      <footer className="foot" data-tone="night">
        <div className="wrap">
          <NeonWord />
          <div className="foot-grid">
            <address>
              {site.address.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
              <a href={maps} className="link-lit mt-3 inline-block" target="_blank" rel="noreferrer">
                Open in Google Maps
              </a>
            </address>
            <div>
              {site.firms.map((f) => (
                <p key={f}>{f}</p>
              ))}
              <p className="mt-3">{site.since ?? <Missing>Year started</Missing>}</p>
            </div>
            <div>
              <p>
                <a href={tel} className="hover:underline">
                  {prettyPhone(site.phone)}
                </a>
              </p>
              <p>
                {site.email ? (
                  <a href={`mailto:${site.email}`} className="hover:underline">
                    {site.email}
                  </a>
                ) : (
                  <Missing>Email</Missing>
                )}
              </p>
              {site.social.map((s) => (
                <p key={s.name}>
                  <a href={s.href} className="link-lit" target="_blank" rel="noreferrer">
                    {s.name}
                  </a>
                </p>
              ))}
              <dl className="mt-3">
                {site.hours.map((h) => (
                  <div key={h.days}>
                    <dt className="inline">{h.days}: </dt>
                    <dd className="inline">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <nav aria-label="Footer" className="flex flex-col items-start gap-1">
              <a href="#how">How it works</a>
              <a href="#footwear">Footwear</a>
              <a href="#app">Customer app</a>
              <a href="#contact">Contact</a>
            </nav>
          </div>
          <p className="mt-14 text-[15px] text-glow/70">© 2026 Marc Group, Bardoli</p>
        </div>
      </footer>
    </>
  );
}
