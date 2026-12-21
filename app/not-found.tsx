import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div className="container-page pt-16">
      <EmptyState
        title="We couldn't find that page"
        message="The listing may have been rented, sold or removed. Plenty more where it came from."
        action={{ href: "/search", label: "Browse homes" }}
      />
    </div>
  );
}
