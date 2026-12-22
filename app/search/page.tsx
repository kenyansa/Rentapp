import type { Metadata } from "next";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import PropertyGrid, { PropertyGridSkeleton } from "@/components/PropertyGrid";
import SearchFilters from "@/components/SearchFilters";
import { describeApiError, logApiError, searchProperties } from "@/lib/bayut";
import type { Currency } from "@/lib/config";
import { getCurrency } from "@/lib/currency";
import { FILTERS, parseSearchParams, type SearchParams } from "@/lib/filters";

type Props = { searchParams: Promise<SearchParams> };

// Allow time for API retries (rate limits) on a cold cache.
export const maxDuration = 30;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = parseSearchParams(await searchParams);
  const type = FILTERS.find((f) => f.key === "type")!.options.find((o) => o.value === q.type);
  const verb = q.purpose === "for-sale" ? "for sale" : "for rent";
  return {
    title: `${type?.label ?? "Properties"}s ${verb}`,
    description: `Browse ${type?.label.toLowerCase() ?? "properties"}s ${verb}, with photos, prices and verified agents.`,
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const [params, currency] = await Promise.all([searchParams, getCurrency()]);
  const q = parseSearchParams(params);
  const heading = q.purpose === "for-sale" ? "Homes for sale" : "Homes for rent";

  return (
    <div className="container-page pt-8">
      <header className="mb-8">
        <p className="eyebrow">Search</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">{heading}</h1>
      </header>

      <div className="grid items-start gap-8 lg:grid-cols-[18rem_1fr]">
        <aside className="lg:sticky lg:top-24">
          <Suspense>
            <SearchFilters currency={currency} />
          </Suspense>
        </aside>

        {/* Re-key on the query so the skeleton shows while a new search streams in. */}
        <Suspense key={JSON.stringify(q)} fallback={<PropertyGridSkeleton count={9} columns={3} />}>
          <Results params={params} currency={currency} />
        </Suspense>
      </div>
    </div>
  );
}

async function Results({ params, currency }: { params: SearchParams; currency: Currency }) {
  const q = parseSearchParams(params);
  let data;
  try {
    data = await searchProperties(q);
  } catch (err) {
    logApiError("search", err);
    const hint = process.env.NODE_ENV === "development" ? describeApiError(err) : null;
    return (
      <EmptyState
        title="We couldn't load listings"
        message={hint ?? "The listings service is not responding right now. Please try again in a minute."}
        action={null}
      />
    );
  }

  if (data.hits.length === 0) {
    return <EmptyState title="No homes match yet" message="Try widening your price range or removing a filter or two." />;
  }

  return (
    <div>
      <p className="mb-5 text-sm text-ink-500">
        <span className="font-semibold text-ink-900">{data.total.toLocaleString("en-US")}</span> results · page {q.page} of{" "}
        {Math.max(data.totalPages, 1)}
      </p>
      <PropertyGrid properties={data.hits} currency={currency} columns={3} priorityCount={3} />
      <Pagination params={params} page={q.page} totalPages={Math.min(data.totalPages, 50)} />
    </div>
  );
}
