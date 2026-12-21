import Link from "next/link";
import clsx from "clsx";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { SearchParams } from "@/lib/filters";

function pageHref(params: SearchParams, page: number) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const value = Array.isArray(v) ? v[0] : v;
    if (value && k !== "page") qs.set(k, value);
  }
  if (page > 1) qs.set("page", String(page));
  const s = qs.toString();
  return s ? `/search?${s}` : "/search";
}

function pageWindow(current: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export default function Pagination({ params, page, totalPages }: { params: SearchParams; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const item = "grid size-10 place-items-center rounded-full text-sm font-semibold transition";
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={pageHref(params, page - 1)} className={clsx(item, "hover:bg-ink-100")} aria-label="Previous page">
          <FiChevronLeft />
        </Link>
      ) : (
        <span className={clsx(item, "text-ink-200")} aria-hidden>
          <FiChevronLeft />
        </span>
      )}
      {pageWindow(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-ink-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={pageHref(params, p)}
            aria-current={p === page ? "page" : undefined}
            className={clsx(item, p === page ? "bg-ink-900 text-white" : "hover:bg-ink-100")}
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={pageHref(params, page + 1)} className={clsx(item, "hover:bg-ink-100")} aria-label="Next page">
          <FiChevronRight />
        </Link>
      ) : (
        <span className={clsx(item, "text-ink-200")} aria-hidden>
          <FiChevronRight />
        </span>
      )}
    </nav>
  );
}
