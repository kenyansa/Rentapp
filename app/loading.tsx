import { PropertyGridSkeleton } from "@/components/PropertyGrid";

export default function Loading() {
  return (
    <div className="container-page pt-8" role="status" aria-label="Loading">
      <div className="mb-8 h-10 w-64 animate-pulse rounded-xl bg-ink-100" />
      <PropertyGridSkeleton />
    </div>
  );
}
