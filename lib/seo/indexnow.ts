import { siteUrl } from "@/lib/data";

/**
 * Notifies IndexNow-participating search engines (Bing, Yandex, etc.) when public
 * content is published or updated, ONLY when INDEXNOW_KEY is configured.
 * Fails silently so CMS saves are never blocked by third-party network issues.
 */
export async function notifyIndexNow(paths: string[]): Promise<void> {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key || paths.length === 0) return;

  const host = new URL(siteUrl).host;
  const urlList = Array.from(
    new Set(
      paths.map((p) =>
        p.startsWith("http") ? p : `${siteUrl}${p.startsWith("/") ? p : `/${p}`}`
      )
    )
  ).slice(0, 100);

  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${siteUrl}/${key}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Non-blocking search ping
  }
}
