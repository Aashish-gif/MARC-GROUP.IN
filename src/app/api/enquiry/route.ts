import { NextResponse } from "next/server";

/**
 * Takes the website enquiry and passes it to the CRM.
 * Set CRM_LEADS_URL (and CRM_LEADS_KEY if the CRM asks for one) to switch it on.
 * Until then it answers { saved: false } and the page offers WhatsApp instead,
 * so no visitor is told "sent" when nothing was saved.
 */
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the form as JSON." }, { status: 400 });

  // Hidden field: only bots fill it.
  if (text(body.website, 10)) return NextResponse.json({ saved: true });

  const lead = {
    name: text(body.name, 80),
    shop: text(body.shop, 120),
    city: text(body.city, 80),
    mobile: text(body.mobile, 15),
    needs: Array.isArray(body.needs)
      ? body.needs
          .map((n) => text(n, 40))
          .filter(Boolean)
          .slice(0, 8)
      : [],
    message: text(body.message, 1000),
    source: "website",
  };
  if (!lead.name || !lead.shop || !lead.city || !/^[6-9]\d{9}$/.test(lead.mobile))
    return NextResponse.json({ error: "Name, shop, city and a 10-digit mobile number are needed." }, { status: 422 });

  const url = process.env.CRM_LEADS_URL;
  if (!url) return NextResponse.json({ saved: false });

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(process.env.CRM_LEADS_KEY ? { "x-api-key": process.env.CRM_LEADS_KEY } : {}) },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`CRM answered ${res.status}`);
    return NextResponse.json({ saved: true });
  } catch (err) {
    console.error("Enquiry not saved in CRM:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "The CRM could not be reached." }, { status: 502 });
  }
}
