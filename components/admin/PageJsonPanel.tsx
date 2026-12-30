"use client";

import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { backupFileName, makeBackup, parseBackup, type BackupPage } from "@/lib/backup";
import { downloadJson } from "./downloadJson";

const button =
  "flex items-center gap-2 rounded-sm border border-navy-950/15 bg-white px-3.5 py-2 text-sm font-medium text-ink-900 hover:border-gold-500/40";

/**
 * Saves the form as it stands to a JSON file, and loads one back. Runs entirely
 * in the browser, so it keeps working while the database is down.
 */
export function PageJsonPanel({
  getPage,
  onLoad,
}: {
  getPage: () => BackupPage;
  onLoad: (post: BackupPage) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [choices, setChoices] = useState<BackupPage[]>([]);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);

  const load = (post: BackupPage) => {
    const current = getPage();
    if (
      (current.title.trim() || current.content.trim()) &&
      !confirm("Formdaki mevcut metnin yerine dosyadaki içerik gelecek. Devam edilsin mi?")
    ) {
      return;
    }
    onLoad(post);
    setChoices([]);
    setNote({ text: `"${post.title}" forma yüklendi. Yayın durumunu kontrol edip Kaydet'e basın.` });
  };

  const readFile = async (file: File) => {
    setNote(null);
    setChoices([]);
    try {
      const posts = parseBackup(await file.text());
      if (posts.length === 1) load(posts[0]);
      else setChoices(posts);
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : "Dosya okunamadı.", bad: true });
    }
  };

  return (
    <div className="rounded-md border border-navy-950/10 bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={button}
          onClick={() => {
            const post = getPage();
            downloadJson(makeBackup([post]), backupFileName(post.slug || "taslak"));
          }}
        >
          <Download className="h-4 w-4" /> JSON olarak indir
        </button>
        <button type="button" className={button} onClick={() => input.current?.click()}>
          <Upload className="h-4 w-4" /> JSON&apos;dan yükle
        </button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          aria-label="JSON yedek dosyası"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ""; // allow picking the same file again
            if (file) void readFile(file);
          }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        İçeriği bilgisayarına yedekler. Kaydet çalışmasa bile indirebilirsin.
      </p>
      {choices.length > 0 && (
        <label className="mt-3 block text-sm text-ink-900">
          Yedekte {choices.length} yazı ve sayfa var, birini seç:
          <select
            className="form-input mt-1.5"
            value=""
            onChange={(e) => load(choices[Number(e.target.value)])}
          >
            <option value="" disabled>
              Seç…
            </option>
            {choices.map((p, i) => (
              <option key={i} value={i}>
                {p.kind === "page" ? "Sayfa: " : "Yazı: "}
                {p.title || p.slug || i + 1}
              </option>
            ))}
          </select>
        </label>
      )}
      {note && (
        <p role="status" className={`mt-3 text-xs ${note.bad ? "text-red-600" : "text-emerald-700"}`}>
          {note.text}
        </p>
      )}
    </div>
  );
}
