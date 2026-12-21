export default function Loading() {
  return (
    <div className="container-page pt-12" role="status" aria-label="Loading listing">
      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <div className="aspect-[16/10] animate-pulse rounded-3xl bg-ink-100" />
          <div className="h-9 w-3/4 animate-pulse rounded-xl bg-ink-100" />
          <div className="h-4 w-full animate-pulse rounded bg-ink-100" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-ink-100" />
        </div>
        <div className="h-80 animate-pulse rounded-3xl bg-ink-100" />
      </div>
    </div>
  );
}
