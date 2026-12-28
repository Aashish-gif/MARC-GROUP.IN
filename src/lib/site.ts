/**
 * Every fact on the website lives here. Anything set to null shows as a dashed
 * placeholder on the page, so nothing is made up by accident.
 */
export const site = {
  name: "Marc Group",
  /** From the Marc Trading Company tax invoice. Confirm before launch. */
  phone: "7863839225",
  whatsapp: "7863839225",
  email: "marctrading786@gmail.com" as string | null,
  firms: ["Marc Trading Company", "New Marc Enterprise"],
  address: ["42/6, Opp. Keshar Kunj, Canal Road", "Bardoli, Dist. Surat, Gujarat 394601"],
  since: null as string | null,
  hours: [
    { days: "Monday to Saturday", time: "10 am to 7 pm" },
    { days: "Sunday", time: "10 am to 2 pm" },
  ],
  social: [{ name: "Instagram", href: "https://www.instagram.com/marc_group_bardoli/" }],
  app: { version: "1.1.1", size: "33 MB" },
};

export const tel = `tel:+91${site.phone}`;

export function whatsapp(text: string) {
  return `https://wa.me/91${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

export const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.address.join(", ")}`)}`;

export function prettyPhone(n: string) {
  return `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
}
