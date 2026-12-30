// Shared JSON backup format for the admin panel: the server export
// (/admin/yedek) and the editor's own download/upload both use it.
// Framework-free so it can run in the browser too.

import type { Page } from "@/lib/db/schema";
import { site } from "@/lib/site";

const BACKUP_FORMAT = "site-yedek";

/** Date columns become ISO strings once serialised. */
type Serialized<T> = {
  [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K];
};

export type BackupPage = Partial<Serialized<Page>> & {
  kind: Page["kind"];
  title: string;
  content: string;
};

export function makeBackup(pages: (Page | BackupPage)[]): string {
  return JSON.stringify(
    {
      format: BACKUP_FORMAT,
      version: 1,
      site: site.domain,
      exportedAt: new Date().toISOString(),
      pages,
    },
    null,
    2,
  );
}

/** e.g. "kvkk-rehberi-2027-01-05.json" (TR date) */
export function backupFileName(name: string): string {
  const day = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
  return `${name}-${day}.json`;
}

const text = (v: unknown) => (typeof v === "string" ? v : "");

/** Reads the posts and pages out of a backup file; throws a Turkish message if it isn't one. */
export function parseBackup(raw: string): BackupPage[] {
  let data: unknown;
  try {
    data = JSON.parse(raw.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("Dosya okunamadı: geçerli bir JSON değil.");
  }
  const file = data as { format?: unknown; site?: unknown; pages?: unknown } | null;
  if (file?.format !== BACKUP_FORMAT || !Array.isArray(file.pages)) {
    throw new Error("Bu dosya bu panelden alınmış bir yedek değil.");
  }
  if (file.site !== site.domain) {
    throw new Error(`Bu yedek başka bir siteye ait: ${text(file.site) || "bilinmiyor"}.`);
  }
  const pages = file.pages
    .filter((p): p is Record<string, unknown> => Boolean(p) && typeof p === "object")
    .map((p) => ({
      kind: p.kind === "page" ? ("page" as const) : ("blog" as const),
      title: text(p.title),
      slug: text(p.slug),
      excerpt: text(p.excerpt),
      content: text(p.content),
      metaTitle: text(p.metaTitle),
      metaDescription: text(p.metaDescription),
      focusKeyword: text(p.focusKeyword),
      coverImageUrl: text(p.coverImageUrl),
      ogImageUrl: text(p.ogImageUrl),
      authorName: text(p.authorName),
      tags: Array.isArray(p.tags) ? p.tags.filter((t): t is string => typeof t === "string") : [],
      noindex: p.noindex === true,
      published: p.published === true,
      publishedAt: text(p.publishedAt) || null,
    }));
  if (pages.length === 0) throw new Error("Bu yedekte yazı veya sayfa yok.");
  return pages;
}
