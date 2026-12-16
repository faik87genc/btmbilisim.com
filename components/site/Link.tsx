import NextLink from "next/link";
import { isValidElement, type ComponentProps, type ReactNode } from "react";

// Drop-in replacements for next/link and <a> that always render a `title`
// attribute (SEO audits flag links without one). An explicit `title` wins,
// then `aria-label`, otherwise the title is derived from the link's visible
// text. No "use client" directive: usable from server and client components.

const MAX_TITLE = 110;

/** Visible text of a React subtree; aria-hidden parts (icons) are skipped. */
function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode; "aria-hidden"?: unknown };
    if (props["aria-hidden"] === true || props["aria-hidden"] === "true") return "";
    // Element boundaries separate words: <span>Başlık</span><span>Açıklama</span>
    return ` ${textOf(props.children)} `;
  }
  return "";
}

export function linkTitle(children: ReactNode): string | undefined {
  const text = textOf(children).replace(/\s+/g, " ").trim();
  if (!text) return undefined;
  if (text.length <= MAX_TITLE) return text;
  const cut = text.slice(0, MAX_TITLE);
  const space = cut.lastIndexOf(" ");
  return `${(space > 60 ? cut.slice(0, space) : cut).replace(/[\s,.;:–—-]+$/, "")}…`;
}

function resolveTitle(title: unknown, ariaLabel: unknown, children: ReactNode): string | undefined {
  if (typeof title === "string" && title.trim()) return title;
  if (typeof ariaLabel === "string" && ariaLabel.trim()) return ariaLabel;
  return linkTitle(children);
}

export default function Link({ title, children, ...rest }: ComponentProps<typeof NextLink>) {
  return (
    // prefetch={false}: viewport prefetch fetched every linked page (60+ per
    // visit) and multiplied Vercel ISR reads; hover still prefetches. An
    // explicit prefetch prop in `rest` overrides this.
    <NextLink prefetch={false} {...rest} title={resolveTitle(title, rest["aria-label"], children)}>
      {children}
    </NextLink>
  );
}

export function A({ title, children, ...rest }: ComponentProps<"a">) {
  return (
    <a {...rest} title={resolveTitle(title, rest["aria-label"], children)}>
      {children}
    </a>
  );
}
