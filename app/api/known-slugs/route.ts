import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { PAGES_CACHE_TAG } from "@/lib/pages";

// Every slug (current + historical) the [slug] routes can answer, for the
// proxy's unknown-slug 404 (lib/slugGuard.ts). The proxy can't use the Next
// data cache itself, so it fetches this instead of querying Neon: the answer
// comes from the data cache, and Neon is read only when an admin save expires
// the tag (or once a day as a backstop). Before this, every bot-probed URL
// could re-query Neon once a minute per server instance, which kept the free
// compute from ever idling.
const cachedSlugs = unstable_cache(
  async () => {
    const rows = await db.select({ slug: pages.slug, slugHistory: pages.slugHistory }).from(pages);
    const out = new Set<string>();
    for (const r of rows) {
      out.add(r.slug);
      for (const s of r.slugHistory) out.add(s);
    }
    return [...out];
  },
  ["known-slugs-v1"],
  { tags: [PAGES_CACHE_TAG], revalidate: 60 * 60 * 24 },
);

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json({ slugs: await cachedSlugs() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("known-slugs: veri okunamadı", e);
    // DB unreachable: the proxy treats any failure as "known" (never 404s a real page).
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
