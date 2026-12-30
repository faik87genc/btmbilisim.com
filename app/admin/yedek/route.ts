import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pages } from "@/lib/db/schema";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { backupFileName, makeBackup } from "@/lib/backup";
import { site } from "@/lib/site";

const NO_STORE = { "Cache-Control": "private, no-store" };

const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Full backup (all posts and pages incl. drafts), or one row with ?id=. */
export async function GET(request: NextRequest) {
  // proxy.ts already guards /admin/*; checked again because this returns drafts.
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!verifySessionToken(token)) {
    return Response.json(
      { error: "Oturum süresi dolmuş. Yeniden giriş yapın." },
      { status: 401, headers: NO_STORE },
    );
  }

  const id = request.nextUrl.searchParams.get("id");
  if (id && !UUID_RE.test(id)) {
    return Response.json({ error: "Geçersiz kayıt kimliği." }, { status: 400, headers: NO_STORE });
  }
  let body: string;
  let name = `${site.domain}-yedek`;
  try {
    if (id) {
      const rows = await db.select().from(pages).where(eq(pages.id, id));
      if (rows.length === 0) {
        return Response.json({ error: "Kayıt bulunamadı." }, { status: 404, headers: NO_STORE });
      }
      name = rows[0].slug;
      body = makeBackup(rows);
    } else {
      body = makeBackup(await db.select().from(pages).orderBy(desc(pages.createdAt)));
    }
  } catch (e) {
    // Never hand out an empty file that looks like a good backup.
    console.error("yedek: veritabanı okunamadı", e);
    return Response.json(
      { error: "Veritabanına ulaşılamadı, yedek alınamadı. Daha sonra tekrar deneyin." },
      { status: 503, headers: NO_STORE },
    );
  }

  return new Response(body, {
    headers: {
      ...NO_STORE,
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${backupFileName(name)}"`,
    },
  });
}
