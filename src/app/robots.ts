import type { MetadataRoute } from "next";

/** Search engines stay out until the real domain is set, so no test address gets listed. */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL || undefined;
  return base ? { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${base}/sitemap.xml` } : { rules: { userAgent: "*", disallow: "/" } };
}
