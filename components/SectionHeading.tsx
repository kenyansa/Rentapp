import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";

export default function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 text-ink-500">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="group btn-ghost shrink-0 self-start sm:self-auto">
          {linkLabel ?? "View all"}
          <FiArrowRight className="transition group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
    </div>
  );
}
