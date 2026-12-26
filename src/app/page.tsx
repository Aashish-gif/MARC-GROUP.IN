import { AppShow } from "@/components/AppShow";
import { NeonWord } from "@/components/Close";
import { About } from "@/components/About";
import { Enquiry } from "@/components/Enquiry";
import { Header } from "@/components/Header";
import { Ride } from "@/components/Ride";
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
        <Ride />
        <About />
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
                  Call <span className="hidden sm:inline">&nbsp;{prettyPhone(site.phone)}</span>
                  <span className="sm:hidden">&nbsp;us</span>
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
              <p>{site.email ?? <Missing>Email</Missing>}</p>
              <p className="mt-3">{site.hours ?? <Missing>Opening hours</Missing>}</p>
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
