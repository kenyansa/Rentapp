"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import clsx from "clsx";
import { FiMenu, FiSearch, FiX } from "react-icons/fi";
import logo from "@/assets/images/mplogo.png";
import { SITE_NAME, type Currency } from "@/lib/config";
import CurrencyToggle from "./CurrencyToggle";

const LINKS = [
  { href: "/", label: "Home", purpose: null },
  { href: "/search?purpose=for-rent", label: "Rent", purpose: "for-rent" },
  { href: "/search?purpose=for-sale", label: "Buy", purpose: "for-sale" },
] as const;

type Variant = "desktop" | "mobile";

const linkClass = (variant: Variant, active: boolean) =>
  clsx(
    "font-semibold transition",
    variant === "desktop" ? "rounded-full px-4 py-2 text-sm" : "block rounded-xl px-4 py-3",
    active ? "bg-ink-900 text-white" : variant === "desktop" ? "text-ink-700 hover:bg-ink-100" : "text-ink-800 hover:bg-ink-50",
  );

function ActiveLinks({ variant, onNavigate, tabIndex }: { variant: Variant; onNavigate?: () => void; tabIndex?: number }) {
  const pathname = usePathname();
  const purpose = useSearchParams().get("purpose") ?? "for-rent";
  return LINKS.map((link) => {
    const active = link.purpose === null ? pathname === "/" : pathname === "/search" && purpose === link.purpose;
    return (
      <li key={link.href}>
        <Link
          href={link.href}
          onClick={onNavigate}
          tabIndex={tabIndex}
          aria-current={active ? "page" : undefined}
          className={linkClass(variant, active)}
        >
          {link.label}
        </Link>
      </li>
    );
  });
}

function Links(props: { variant: Variant; onNavigate?: () => void; tabIndex?: number }) {
  // useSearchParams needs a Suspense boundary so static pages are not forced into client rendering.
  const fallback = LINKS.map((link) => (
    <li key={link.href}>
      <Link href={link.href} tabIndex={props.tabIndex} className={linkClass(props.variant, false)}>
        {link.label}
      </Link>
    </li>
  ));
  return (
    <Suspense fallback={fallback}>
      <ActiveLinks {...props} />
    </Suspense>
  );
}

export default function Navbar({ currency }: { currency: Currency }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={clsx(
        "sticky top-0 z-40 transition-all duration-300",
        scrolled ? "border-b border-ink-100 bg-white/85 shadow-sm backdrop-blur-lg" : "bg-sand",
      )}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Image src={logo} alt="" width={36} height={34} className="rounded-lg bg-ink-900 p-0.5" priority />
          <span className="font-display text-xl font-semibold tracking-tight">{SITE_NAME}</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          <Links variant="desktop" />
        </ul>

        <div className="flex items-center gap-2">
          <CurrencyToggle currency={currency} className="hidden sm:inline-grid" />
          <Link href="/search" className="btn-primary hidden sm:inline-flex">
            <FiSearch aria-hidden /> Find a home
          </Link>
          <button
            type="button"
            className="btn-ghost size-10 p-0 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <FiX className="size-5" /> : <FiMenu className="size-5" />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="border-b border-ink-100 bg-white md:hidden"
      >
        <ul className="container-page space-y-1 py-3">
          <Links variant="mobile" onNavigate={() => setOpen(false)} />
          <li className="flex items-center justify-between px-4 pt-2 sm:hidden">
            <span className="text-sm font-semibold text-ink-500">Currency</span>
            <CurrencyToggle currency={currency} />
          </li>
          <li className="pt-2 sm:hidden">
            <Link href="/search" onClick={() => setOpen(false)} className="btn-primary w-full">
              <FiSearch aria-hidden /> Find a home
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
