import Image from "next/image";
import Link from "next/link";
import { FaBath, FaBed } from "react-icons/fa";
import { BsGridFill } from "react-icons/bs";
import { GoVerified } from "react-icons/go";
import { FiMapPin } from "react-icons/fi";
import clsx from "clsx";
import fallback from "@/assets/images/beautiful.jpg";
import { formatArea, formatPrice, locationLabel } from "@/lib/format";
import type { Currency } from "@/lib/config";
import type { PropertySummary } from "@/lib/types";

export default function PropertyCard({
  property,
  currency: display,
  priority = false,
}: {
  property: PropertySummary;
  currency: Currency;
  priority?: boolean;
}) {
  const { externalID, title, price, currency, rentFrequency, purpose, rooms, baths, area, isVerified, coverPhoto, agency, location } =
    property;
  const place = locationLabel(location);
  const areaText = formatArea(area);
  const forSale = purpose === "for-sale";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-ink-100 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink-100">
        <Image
          src={coverPhoto?.url ?? fallback}
          alt={title}
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          className="object-cover text-transparent transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink-900/70 to-transparent" />
        <div className="absolute top-3 left-3 flex gap-2">
          {purpose && (
            <span
              className={clsx(
                "rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase",
                forSale ? "bg-coral-500" : "bg-teal-600",
              )}
            >
              {forSale ? "For sale" : "For rent"}
            </span>
          )}
          {isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink-800">
              <GoVerified className="text-teal-600" aria-hidden /> Verified
            </span>
          )}
        </div>
        <p className="absolute bottom-3 left-4 font-display text-2xl font-semibold text-white drop-shadow">
          {formatPrice(price, display, rentFrequency, currency)}
        </p>
        {agency?.logo?.url && (
          <Image
            src={agency.logo.url}
            alt={agency.name ?? "Agency"}
            width={40}
            height={40}
            className="absolute right-3 bottom-3 size-10 rounded-full bg-white object-contain p-1 ring-2 ring-white"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="line-clamp-2 font-semibold leading-snug text-ink-900">
          <Link href={`/property/${externalID}`} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        {place && (
          <p className="flex items-center gap-1.5 text-sm text-ink-500">
            <FiMapPin className="shrink-0" aria-hidden />
            <span className="truncate">{place}</span>
          </p>
        )}
        <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-ink-100 pt-3 text-sm text-ink-700">
          {rooms != null && (
            <div className="flex items-center gap-1.5">
              <FaBed className="text-gold-600" aria-hidden />
              <dt className="sr-only">Bedrooms</dt>
              <dd>{rooms === 0 ? "Studio" : `${rooms} bd`}</dd>
            </div>
          )}
          {baths != null && (
            <div className="flex items-center gap-1.5">
              <FaBath className="text-gold-600" aria-hidden />
              <dt className="sr-only">Bathrooms</dt>
              <dd>{baths} ba</dd>
            </div>
          )}
          {areaText && (
            <div className="flex items-center gap-1.5">
              <BsGridFill className="text-gold-600" aria-hidden />
              <dt className="sr-only">Area</dt>
              <dd>{areaText}</dd>
            </div>
          )}
        </dl>
      </div>
    </article>
  );
}
