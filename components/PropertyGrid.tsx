import PropertyCard from "./PropertyCard";
import type { Currency } from "@/lib/config";
import type { PropertySummary } from "@/lib/types";

export default function PropertyGrid({
  properties,
  currency,
  columns = 4,
  priorityCount = 0,
}: {
  properties: PropertySummary[];
  currency: Currency;
  columns?: 3 | 4;
  priorityCount?: number;
}) {
  return (
    <ul
      className={
        columns === 4
          ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      }
    >
      {properties.map((property, i) => (
        <li key={property.externalID} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
          <PropertyCard property={property} currency={currency} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

export function PropertyGridSkeleton({ count = 8, columns = 4 }: { count?: number; columns?: 3 | 4 }) {
  return (
    <ul
      aria-hidden
      className={
        columns === 4
          ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      }
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-3xl bg-white ring-1 ring-ink-100">
          <div className="aspect-[4/3] animate-pulse bg-ink-100" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-4/5 animate-pulse rounded bg-ink-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-ink-100" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-ink-100" />
          </div>
        </li>
      ))}
    </ul>
  );
}
