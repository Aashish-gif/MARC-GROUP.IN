import { cacheLife } from "next/cache";

const API = process.env.CRM_API_URL || "https://api-marcgroup.instabizweb.com/api/v1";

/** Number of articles in stock right now, from the same catalogue the app reads. */
export async function articlesInStock(): Promise<number | null> {
  "use cache";
  cacheLife("hours");
  try {
    const res = await fetch(`${API}/app-catalog/public/listings?limit=1&stock=in`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { meta?: { total?: number } };
    return body.meta?.total ?? null;
  } catch {
    return null;
  }
}
