"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import clsx from "clsx";
import { FiRotateCcw, FiSliders } from "react-icons/fi";
import type { Currency } from "@/lib/config";
import { FILTERS, isPriceKey, priceLabel, priceOptions, type FilterKey, type FilterOption } from "@/lib/filters";

export default function SearchFilters({ currency }: { currency: Currency }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const purpose = searchParams.get("purpose") ?? "for-rent";

  const update = (key: FilterKey, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key === "purpose" && value === "for-sale") params.delete("rentFrequency");
    params.delete("page"); // any filter change starts from the first page
    startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  };

  const reset = () => startTransition(() => router.push(pathname, { scroll: false }));
  const activeCount = FILTERS.filter((f) => searchParams.get(f.key)).length;

  const optionsFor = (key: FilterKey, fallback: FilterOption[]): FilterOption[] => {
    if (!isPriceKey(key)) return fallback;
    const options = priceOptions(key, currency);
    // A price chosen in the other currency (or from a shared link) is not one of this currency's
    // steps: keep it selectable, labelled in the current currency.
    const current = searchParams.get(key);
    if (current && !options.some((o) => o.value === current)) {
      options.unshift({ label: `≈ ${priceLabel(Number(current), currency)}`, value: current });
    }
    return options;
  };

  return (
    <section
      aria-label="Filters"
      aria-busy={pending}
      className={clsx(
        "rounded-3xl bg-white p-5 shadow-card ring-1 ring-ink-100 transition",
        pending && "opacity-70",
      )}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold">
          <FiSliders aria-hidden /> Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-gold-100 px-2 py-0.5 text-xs font-bold text-gold-600">{activeCount}</span>
          )}
        </h2>
        {activeCount > 0 && (
          <button type="button" onClick={reset} className="flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-ink-900">
            <FiRotateCcw aria-hidden /> Reset
          </button>
        )}
      </div>

      {/* Purpose as a segmented control: the most important filter */}
      <div role="radiogroup" aria-label="Purpose" className="mb-4 grid grid-cols-2 gap-1 rounded-full bg-ink-50 p-1">
        {FILTERS[0]!.options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={purpose === o.value}
            onClick={() => update("purpose", o.value)}
            className={clsx(
              "rounded-full py-2 text-sm font-semibold transition",
              purpose === o.value ? "bg-ink-900 text-white shadow" : "text-ink-600 hover:text-ink-900",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {FILTERS.slice(1)
          .filter((f) => f.key !== "rentFrequency" || purpose === "for-rent")
          .map((filter) => (
            <label key={filter.key} className="block">
              <span className="mb-1 block text-xs font-semibold text-ink-500">{filter.label}</span>
              <select
                className="field"
                value={searchParams.get(filter.key) ?? ""}
                onChange={(e) => update(filter.key, e.target.value)}
              >
                <option value="">Any</option>
                {optionsFor(filter.key, filter.options).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
      </div>
    </section>
  );
}
