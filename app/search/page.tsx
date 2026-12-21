import type { Metadata } from "next";
import { Suspense } from "react";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import PropertyGrid, { PropertyGridSkeleton } from "@/components/PropertyGrid";
import SearchFilters from "@/components/SearchFilters";
import { searchProperties } from "@/lib/bayut";
import { FILTERS, parseSearchParams, type SearchParams } from "@/lib/filters";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = parseSearchParams(await searchParams);
  const type = FILTERS.find((f) => f.key === "categoryExternalID")!.options.find((o) => o.value === q.categoryExternalID);
  const verb = q.purpose === "for-sale" ? "for sale" : "for rent";
  return {
    title: `${type?.label ?? "Properties"}s ${verb}`,
    description: `Browse ${type?.label.toLowerCase() ?? "properties"}s ${verb}, with photos, prices and verified agents.`,
  };
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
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
            <SearchFilters />
          </Suspense>
        </aside>

        {/* Re-key on the query so the skeleton shows while a new search streams in. */}
        <Suspense key={JSON.stringify(q)} fallback={<PropertyGridSkeleton count={9} columns={3} />}>
          <Results params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Results({ params }: { params: SearchParams }) {
  const q = parseSearchParams(params);
  let data;
  try {
    data = await searchProperties(q);
  } catch (err) {
    console.error("[search] failed:", err);
    return (
      <EmptyState
        title="We couldn't load listings"
        message="The listings service is not responding right now. Please try again in a minute."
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
        <span className="font-semibold text-ink-900">{data.nbHits.toLocaleString("en-US")}</span> results · page {q.page} of{" "}
        {Math.max(data.nbPages, 1)}
      </p>
      <PropertyGrid properties={data.hits} columns={3} priorityCount={3} />
      <Pagination params={params} page={q.page} totalPages={Math.min(data.nbPages, 50)} />
    </div>
  );
}
