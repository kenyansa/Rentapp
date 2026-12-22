import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiCheckCircle, FiHome, FiKey, FiLayers, FiSearch, FiShield, FiSun, FiTrendingUp } from "react-icons/fi";
import hero from "@/assets/images/beautiful.jpg";
import PropertyGrid from "@/components/PropertyGrid";
import SectionHeading from "@/components/SectionHeading";
import { getFeatured } from "@/lib/bayut";
import { getCurrency } from "@/lib/currency";
import { FILTERS } from "@/lib/filters";

// Rendered per request (it reads the currency cookie); the API data itself is cached for a day
// in lib/bayut.ts, so this costs no extra API quota.

// Two API calls with retries can take a while on a cold cache; stay inside the function limit.
export const maxDuration = 45;

const CATEGORIES = [
  { label: "Apartments", id: "apartments", icon: FiLayers, tint: "from-gold-100 to-white" },
  { label: "Villas", id: "villas", icon: FiSun, tint: "from-teal-600/10 to-white" },
  { label: "Townhouses", id: "townhouses", icon: FiHome, tint: "from-coral-500/10 to-white" },
  { label: "Penthouses", id: "penthouse", icon: FiTrendingUp, tint: "from-ink-100 to-white" },
];

const PERKS = [
  {
    icon: FiShield,
    title: "Verified listings",
    body: "Look for the verified badge: those homes were checked against real photos and ownership records.",
  },
  {
    icon: FiSearch,
    title: "Search that keeps up",
    body: "Filter by price, size, rooms and furnishing. Every filter lives in the URL, so you can share a search.",
  },
  {
    icon: FiKey,
    title: "Rent or buy, one place",
    body: "Daily stays, yearly leases or a home to own. Switch between them without starting over.",
  },
];

export default async function Home() {
  // One after the other, not in parallel: the API's free plan rejects concurrent requests (429).
  const rent = await getFeatured("for-rent");
  const sale = await getFeatured("for-sale");
  const currency = await getCurrency();
  const typeFilter = FILTERS.find((f) => f.key === "type")!;

  return (
    <>
      {/* Hero */}
      <section className="container-page pt-4">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink-900">
          <Image
            src={hero}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="-z-10 object-cover opacity-60"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-900 via-ink-900/70 to-transparent" />
          <div className="max-w-2xl px-6 py-20 sm:px-12 sm:py-28 lg:py-32">
            <p className="eyebrow animate-fade-up text-gold-300">Rent · Buy · Live</p>
            <h1 className="mt-4 animate-fade-up font-display text-4xl leading-[1.05] font-semibold text-white [animation-delay:80ms] sm:text-6xl">
              A home that fits <span className="text-gold-400 italic">the way you live.</span>
            </h1>
            <p className="mt-5 max-w-lg animate-fade-up text-lg text-ink-200 [animation-delay:160ms]">
              Apartments, villas and townhouses, with real photos, honest prices and verified agents.
            </p>

            {/* Works without JavaScript: a plain GET form to /search */}
            <form
              action="/search"
              className="mt-8 grid animate-fade-up gap-2 rounded-3xl bg-white p-2 shadow-lift [animation-delay:240ms] sm:grid-cols-[auto_1fr_auto] sm:rounded-full"
            >
              <label className="sr-only" htmlFor="hero-purpose">Purpose</label>
              <select id="hero-purpose" name="purpose" className="field rounded-full border-0 bg-ink-50 font-semibold sm:w-32">
                <option value="for-rent">Rent</option>
                <option value="for-sale">Buy</option>
              </select>
              <label className="sr-only" htmlFor="hero-type">Property type</label>
              <select id="hero-type" name="type" className="field rounded-full border-0">
                {typeFilter.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-primary px-7 py-3">
                <FiSearch aria-hidden /> Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="container-page mt-8">
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Homes for rent", value: rent.total },
            { label: "Homes for sale", value: sale.total },
            { label: "Property types", value: typeFilter.options.length },
            { label: "Updated", value: "Daily" },
          ].map((s) => (
            <div key={s.label} className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-ink-100">
              <dt className="text-sm text-ink-500">{s.label}</dt>
              <dd className="mt-1 font-display text-3xl font-semibold">
                {typeof s.value === "number" ? (s.value > 0 ? s.value.toLocaleString("en-US") : "—") : s.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Browse by type */}
      <section className="container-page mt-24">
        <SectionHeading eyebrow="Browse" title="Start with the kind of place you want" />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.map(({ label, id, icon: Icon, tint }) => (
            <li key={id}>
              <Link
                href={`/search?type=${id}`}
                className={`group flex h-full flex-col justify-between gap-10 rounded-3xl bg-gradient-to-br ${tint} p-6 ring-1 ring-ink-100 transition hover:-translate-y-1 hover:shadow-lift`}
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-xl text-ink-900 shadow-card transition group-hover:bg-gold-500">
                  <Icon aria-hidden />
                </span>
                <span className="flex items-center justify-between font-semibold">
                  {label}
                  <FiArrowRight className="transition group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured rentals */}
      <section className="container-page mt-24">
        <SectionHeading
          eyebrow="For rent"
          title="Fresh rentals this week"
          description="Apartments, villas and homes, ready to move into."
          href="/search?purpose=for-rent"
          linkLabel="All rentals"
        />
        {rent.hits.length > 0 ? (
          <PropertyGrid properties={rent.hits} currency={currency} />
        ) : (
          <Unavailable />
        )}
      </section>

      {/* Split banner */}
      <section className="container-page mt-24">
        <div className="grid overflow-hidden rounded-[2rem] bg-ink-900 text-white lg:grid-cols-2">
          <div className="p-10 sm:p-14">
            <p className="eyebrow text-gold-300">Buy a home</p>
            <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Find, buy and own your dream home.</h2>
            <ul className="mt-6 space-y-3 text-ink-200">
              {["Villas, apartments, penthouses and plots", "Verified agents you can reach directly", "Transparent pricing, no surprises"].map(
                (t) => (
                  <li key={t} className="flex items-start gap-3">
                    <FiCheckCircle className="mt-1 shrink-0 text-gold-400" aria-hidden /> {t}
                  </li>
                ),
              )}
            </ul>
            <Link href="/search?purpose=for-sale" className="btn-primary mt-8">
              Explore homes for sale <FiArrowRight aria-hidden />
            </Link>
          </div>
          <div className="relative min-h-72">
            {sale.hits[0]?.coverPhoto?.url ? (
              <Image src={sale.hits[0].coverPhoto.url} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            ) : (
              <Image src={hero} alt="" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            )}
          </div>
        </div>
      </section>

      {/* Featured sales */}
      <section className="container-page mt-24">
        <SectionHeading
          eyebrow="For sale"
          title="Homes worth owning"
          description="Handpicked properties on the market now."
          href="/search?purpose=for-sale"
          linkLabel="All homes for sale"
        />
        {sale.hits.length > 0 ? <PropertyGrid properties={sale.hits} currency={currency} /> : <Unavailable />}
      </section>

      {/* Why us */}
      <section className="container-page mt-24">
        <SectionHeading eyebrow="Why Magnum" title="Less hunting, more living" />
        <ul className="grid gap-6 md:grid-cols-3">
          {PERKS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-3xl bg-white p-8 shadow-card ring-1 ring-ink-100">
              <span className="grid size-12 place-items-center rounded-2xl bg-gold-100 text-xl text-gold-600">
                <Icon aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-ink-500">{body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Unavailable() {
  return (
    <p className="rounded-3xl border border-dashed border-ink-200 bg-white px-6 py-12 text-center text-ink-500">
      Listings are taking a moment to load. Please check back shortly.
    </p>
  );
}
