"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { backupFileName } from "@/lib/backup";
import { site } from "@/lib/site";
import { downloadJson } from "./downloadJson";

/** Downloads a JSON backup from /admin/yedek — everything, or a single row. */
export function BackupButton({ post }: { post?: { id: string; slug: string } }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(post ? `/admin/yedek/?id=${post.id}` : "/admin/yedek/");
      // An expired session is redirected to the login page (HTML, status 200).
      if (res.redirected) throw new Error("Oturum süresi dolmuş. Yeniden giriş yapın.");
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Yedek alınamadı.");
      }
      downloadJson(await res.text(), backupFileName(post ? post.slug : `${site.domain}-yedek`));
    } catch (e) {
      setError(
        e instanceof TypeError || !(e instanceof Error)
          ? "Bağlantı kurulamadı, yedek alınamadı."
          : e.message,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className={
          post
            ? "flex items-center gap-1.5 text-sm text-ink-900 hover:text-gold-500 disabled:opacity-60"
            : "flex items-center gap-2 rounded-sm border border-navy-950/15 bg-white px-4 py-2 text-sm font-medium text-ink-900 hover:border-gold-500/40 disabled:opacity-60"
        }
      >
        <Download className="h-4 w-4" />
        {busy ? "Hazırlanıyor…" : post ? "JSON" : "Tümünü JSON indir"}
      </button>
      {error && (
        <span role="alert" className="max-w-64 text-right text-xs text-red-600">
          {error}
        </span>
      )}
    </span>
  );
}
