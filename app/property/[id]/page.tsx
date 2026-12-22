import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FaBath, FaBed } from "react-icons/fa";
import { BsGridFill } from "react-icons/bs";
import { GoVerified } from "react-icons/go";
import { FiArrowLeft, FiCheck, FiMapPin, FiPhone } from "react-icons/fi";
import Gallery from "@/components/Gallery";
import { getProperty } from "@/lib/bayut";
import { getCurrency } from "@/lib/currency";
import { formatArea, formatPrice, humanize, locationLabel } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

// Allow time for API retries (rate limits) on a cold cache.
export const maxDuration = 30;

// Dedupe the request between generateMetadata and the page.
const load = cache(getProperty);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await load((await params).id);
  if (!property) return { title: "Listing not found" };
  const description = property.description?.slice(0, 160);
  return {
    title: property.title,
    description,
    openGraph: {
      title: property.title,
      description,
      images: property.coverPhoto?.url ? [{ url: property.coverPhoto.url }] : undefined,
    },
  };
}

export default async function PropertyPage({ params }: Props) {
  const [property, display] = await Promise.all([load((await params).id), getCurrency()]);
  if (!property) notFound();

  const {
    title, price, currency, rentFrequency, purpose, rooms, baths, area, isVerified, description, type,
    furnishingStatus, amenities, photos, agency, location, coverPhoto, phone, contactName, completionStatus,
  } = property;
  const place = locationLabel(location);
  const amenityList = amenities;
  const gallery = photos.length ? photos : coverPhoto ? [coverPhoto] : [];
  const facts = [
    { label: "Type", value: humanize(type) },
    { label: "Purpose", value: humanize(purpose) },
    { label: "Furnishing", value: humanize(furnishingStatus) },
    { label: "Status", value: humanize(completionStatus) },
    { label: "Area", value: formatArea(area) },
  ].filter((f) => f.value);
  const back = `/search?purpose=${purpose === "for-sale" ? "for-sale" : "for-rent"}`;

  return (
    <article className="container-page pt-6">
      <Link href={back} className="inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-ink-900">
        <FiArrowLeft aria-hidden /> Back to results
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <Gallery photos={gallery} title={title} />

          <header className="mt-8">
            <div className="flex flex-wrap items-center gap-2">
              {isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-600/10 px-3 py-1 text-xs font-bold text-teal-600">
                  <GoVerified aria-hidden /> Verified
                </span>
              )}
              {place && (
                <span className="inline-flex items-center gap-1 text-sm text-ink-500">
                  <FiMapPin aria-hidden /> {place}
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{title}</h1>
          </header>

          <dl className="mt-6 grid grid-cols-3 gap-3">
            {[
              { icon: FaBed, label: "Bedrooms", value: rooms === 0 ? "Studio" : rooms },
              { icon: FaBath, label: "Bathrooms", value: baths },
              { icon: BsGridFill, label: "Area", value: formatArea(area) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-ink-100">
                <Icon className="text-gold-600" aria-hidden />
                <dt className="mt-2 text-xs text-ink-500">{label}</dt>
                <dd className="font-semibold">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>

          {description && (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-semibold">About this home</h2>
              <p className="mt-4 leading-relaxed whitespace-pre-line text-ink-700">{description}</p>
            </section>
          )}

          {amenityList.length > 0 && (
            <section className="mt-10">
              <h2 className="font-display text-2xl font-semibold">Amenities</h2>
              <ul className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
                {amenityList.map((a) => (
                  <li key={a} className="flex items-center gap-2 text-ink-700">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold-100 text-gold-600">
                      <FiCheck className="size-3.5" aria-hidden />
                    </span>
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-ink-100">
            <p className="text-sm text-ink-500">{purpose === "for-sale" ? "Asking price" : "Rent"}</p>
            <p className="mt-1 font-display text-3xl font-semibold">{formatPrice(price, display, rentFrequency, currency)}</p>

            <dl className="mt-6 divide-y divide-ink-100 text-sm">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between py-3">
                  <dt className="text-ink-500">{f.label}</dt>
                  <dd className="font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>

            {(agency?.name || contactName) && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-ink-50 p-4">
                {agency?.logo?.url && (
                  <Image src={agency.logo.url} alt="" width={48} height={48} className="size-12 rounded-full bg-white object-contain p-1" />
                )}
                <div className="min-w-0">
                  {contactName && <p className="truncate font-semibold">{contactName}</p>}
                  {agency?.name && <p className="truncate text-sm text-ink-500">{agency.name}</p>}
                </div>
              </div>
            )}

            {phone ? (
              <a href={`tel:${phone}`} className="btn-primary mt-6 w-full py-3">
                <FiPhone aria-hidden /> Call agent
              </a>
            ) : (
              <Link href={back} className="btn-dark mt-6 w-full py-3">
                See similar homes
              </Link>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
