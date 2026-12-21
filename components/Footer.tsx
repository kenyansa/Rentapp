import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

const COLUMNS = [
  {
    title: "Rent",
    links: [
      { label: "Apartments", href: "/search?purpose=for-rent&categoryExternalID=4" },
      { label: "Villas", href: "/search?purpose=for-rent&categoryExternalID=3" },
      { label: "Townhouses", href: "/search?purpose=for-rent&categoryExternalID=16" },
      { label: "Monthly rentals", href: "/search?purpose=for-rent&rentFrequency=monthly" },
    ],
  },
  {
    title: "Buy",
    links: [
      { label: "Apartments", href: "/search?purpose=for-sale&categoryExternalID=4" },
      { label: "Villas", href: "/search?purpose=for-sale&categoryExternalID=3" },
      { label: "Penthouses", href: "/search?purpose=for-sale&categoryExternalID=18" },
      { label: "Plots", href: "/search?purpose=for-sale&categoryExternalID=14" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Newest listings", href: "/search?sort=date-desc" },
      { label: "Verified only", href: "/search?sort=verified-score" },
      { label: "Furnished homes", href: "/search?furnishingStatus=furnished" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-ink-900 text-ink-200">
      <div className="container-page grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-semibold text-white">{SITE_NAME}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-400">
            Verified homes to rent and buy, with real photos and honest prices. Find the place that fits your life.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-bold tracking-wider text-white uppercase">{col.title}</p>
            <ul className="mt-4 space-y-3 text-sm">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-gold-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-400 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} KenTech Products Inc. Designed by Kenyansa.
          </p>
          <p>Listing data provided by Bayut.</p>
        </div>
      </div>
    </footer>
  );
}
