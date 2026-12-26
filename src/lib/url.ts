import { networkInterfaces } from "node:os";

/**
 * Public address of the site. Set NEXT_PUBLIC_SITE_URL once the domain is live.
 * On a developer's machine it falls back to the Wi-Fi address, so a phone on the
 * same network can scan the QR code and test the download.
 */
export function siteUrl(): string | null {
  const set = process.env.NEXT_PUBLIC_SITE_URL;
  if (set) return set.replace(/\/$/, "");
  // On Vercel: the custom domain once one is attached, the vercel.app address before that.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (host) return `https://${host}`;
  if (process.env.NODE_ENV === "production" && !process.env.PREVIEW_LAN) return null;
  for (const list of Object.values(networkInterfaces()))
    for (const n of list ?? []) if (n.family === "IPv4" && !n.internal && /^(192\.168|10)\./.test(n.address)) return `http://${n.address}:${process.env.PORT ?? 3000}`;
  return null;
}
