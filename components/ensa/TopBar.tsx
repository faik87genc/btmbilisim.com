import { A } from "@/components/site/Link";
import { Headphones, MapPin, Phone, SearchCheck } from "lucide-react";
import { Container } from "./Container";
import { site } from "@/lib/site";

// Trust strip above the header. Only statements that are true for BTM —
// counts come from the data files, no invented customer/year figures.
const badges = [
  { icon: Headphones, label: "7/24 Teknik Destek" },
  { icon: SearchCheck, label: "Ücretsiz Keşif" },
  { icon: MapPin, label: "Gebze · Kocaeli · İstanbul" },
];

export function TopBar() {
  return (
    <div className="hidden bg-navy-950 py-2 text-xs font-medium text-slate-300 md:block">
      <Container className="flex items-center justify-between gap-6 lg:max-w-7xl">
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-1">
          {badges.map((b) => (
            <li key={b.label} className="flex items-center gap-1.5">
              <b.icon className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
              {b.label}
            </li>
          ))}
        </ul>
        <A href={site.phone.href} className="flex shrink-0 items-center gap-1.5 font-semibold tabular-nums text-white hover:text-gold-300">
          <Phone className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" />
          {site.phone.display}
        </A>
      </Container>
    </div>
  );
}
