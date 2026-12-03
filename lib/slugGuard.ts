import { fallbackPages } from "@/lib/fallbackPages";

// Does a one-segment URL (/<slug>/ or /blog/<slug>/) belong to a page we
// know? Used by proxy.ts to answer unknown slugs with a plain 404 BEFORE they
// reach the ISR-cached [slug] route: every distinct bot-probed URL that
// rendered a 404 there was a separate ISR cache write, which exhausted
// Vercel's free 200k writes/month.
//
// The slug list comes from /api/known-slugs/ (served from the Next data cache,
// see that route) rather than from Neon directly, so proxy traffic — mostly
// bots probing random URLs — never wakes the database. The set is kept in
// module memory per server instance: refreshed every 5 minutes, and at most
// once a minute when a miss suggests a brand-new post. Any failure answers
// "known" so an outage never turns real pages into 404s.
const TTL_MS = 5 * 60_000;
const MISS_REFRESH_MS = 60_000;

let known: Set<string> | null = null;
let loadedAt = 0;
let loading: Promise<void> | null = null;

async function load(origin: string): Promise<void> {
  const res = await fetch(`${origin}/api/known-slugs/`, { cache: "no-store" });
  if (!res.ok) throw new Error(`known-slugs ${res.status}`);
  const { slugs } = (await res.json()) as { slugs: string[] };
  const next = new Set<string>(slugs);
  for (const p of fallbackPages()) next.add(p.slug);
  known = next;
  loadedAt = Date.now();
}

function refresh(origin: string): Promise<void> {
  loading ??= load(origin).finally(() => {
    loading = null;
  });
  return loading;
}

export async function isKnownSlug(slug: string, origin: string): Promise<boolean> {
  try {
    const age = Date.now() - loadedAt;
    if (!known || age > TTL_MS) await refresh(origin);
    if (known!.has(slug)) return true;
    if (Date.now() - loadedAt > MISS_REFRESH_MS) {
      await refresh(origin);
      return known!.has(slug);
    }
    return false;
  } catch {
    return true;
  }
}
