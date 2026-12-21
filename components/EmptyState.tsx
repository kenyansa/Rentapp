import Image from "next/image";
import Link from "next/link";
import nores from "@/assets/images/nores.png";

export default function EmptyState({
  title,
  message,
  action = { href: "/search", label: "Clear filters" },
}: {
  title: string;
  message: string;
  action?: { href: string; label: string } | null;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-16 text-center">
      <Image src={nores} alt="" className="w-56 opacity-80" />
      <h2 className="mt-6 font-display text-2xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-ink-500">{message}</p>
      {action && (
        <Link href={action.href} className="btn-dark mt-6">
          {action.label}
        </Link>
      )}
    </div>
  );
}
