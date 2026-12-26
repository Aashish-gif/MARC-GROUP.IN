import { connection } from "next/server";

/**
 * The QR code and every "Get the app" link point here, never at the file itself.
 * When the app moves (a new version, or the Play Store), change APP_DOWNLOAD_URL
 * and printed QR codes keep working. connection() makes it read the setting on
 * every visit instead of fixing it when the site is built.
 */
export async function GET() {
  await connection();
  return new Response(null, { status: 302, headers: { Location: process.env.APP_DOWNLOAD_URL || "/downloads/marc-group-app.apk" } });
}
