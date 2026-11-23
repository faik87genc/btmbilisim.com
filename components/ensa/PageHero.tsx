import Link from "@/components/site/Link";
import { ChevronRight } from "lucide-react";
import { Container } from "./Container";
import { JsonLd } from "@/components/site/Parts";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import type { Crumb } from "@/lib/siteView";

/**
 * Dark page header used by every content route: breadcrumb trail (+ its
 * BreadcrumbList schema), optional eyebrow, the page <h1> and a lead line.
 * `children` renders under the lead (meta row, tag chips, ...).
 * `compact` shortens the vertical padding (contact page: the form moves up);
 * `overlap` leaves extra room below for a panel pulled up over the hero.
 *
 * Identity v2.1: warm paper ground with the soft brand light glows
 * (.bg-blueprint-light) — the same light hero as the home and about pages.
 */
export function PageHero({
  title,
  lead,
  eyebrow,
  crumbs,
  children,
  compact = false,
  overlap = false,
}: {
  title: string;
  lead?: string | null;
  eyebrow?: string;
  /** Trail after "Ana Sayfa"; the last entry is the current page. */
  crumbs?: Crumb[];
  children?: React.ReactNode;
  compact?: boolean;
  overlap?: boolean;
}) {
  const top = compact ? "pt-12 md:pt-16" : "pt-14 md:pt-20";
  const bottom = overlap ? "pb-28 md:pb-36" : compact ? "pb-12 md:pb-16" : "pb-14 md:pb-20";
  return (
    <section className={`relative overflow-hidden bg-paper-50 ${top} ${bottom}`}>
      <div className="bg-blueprint-light pointer-events-none absolute inset-0" aria-hidden="true" />
      <Container className="relative">
        <div className="max-w-3xl">
          {crumbs && crumbs.length > 0 && (
            <>
              <JsonLd data={breadcrumbJsonLd(crumbs)} />
              <nav aria-label="Sayfa yolu" className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                <Link href="/" className="text-gold-700 hover:text-gold-800">
                  Ana Sayfa
                </Link>
                {crumbs.map((c, i) => (
                  <span key={i} className="contents">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    {i === crumbs.length - 1 || !c.href ? (
                      <span className="text-ink-900" aria-current={i === crumbs.length - 1 ? "page" : undefined}>
                        {c.text}
                      </span>
                    ) : (
                      <Link href={c.href} className="text-gold-700 hover:text-gold-800">
                        {c.text}
                      </Link>
                    )}
                  </span>
                ))}
              </nav>
            </>
          )}
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="text-balance font-display text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-navy-950 md:text-[2.75rem]">
            {title}
          </h1>
          {lead && <p className="mt-5 max-w-2xl text-pretty text-lg leading-[1.65] text-slate-500">{lead}</p>}
          {children}
        </div>
      </Container>
    </section>
  );
}
