"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import type { Photo } from "@/lib/types";

export default function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [index, setIndex] = useState(0);
  const thumbs = useRef<HTMLUListElement>(null);
  const count = photos.length;

  const go = useCallback((next: number) => setIndex((next + count) % count), [count]);

  useEffect(() => {
    thumbs.current?.children[index]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [index]);

  if (count === 0) return null;
  const current = photos[index]!;

  return (
    <div
      className="space-y-3"
      role="region"
      aria-roledescription="carousel"
      aria-label={`Photos of ${title}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
    >
      <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-ink-100 shadow-card">
        <Image
          key={current.url}
          src={current.url}
          alt={current.title ?? `${title}, photo ${index + 1}`}
          fill
          priority={index === 0}
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="animate-fade-up object-cover text-transparent [animation-duration:400ms]"
        />
        {count > 1 && (
          <>
            {[
              { dir: -1, label: "Previous photo", icon: FiChevronLeft, pos: "left-4" },
              { dir: 1, label: "Next photo", icon: FiChevronRight, pos: "right-4" },
            ].map(({ dir, label, icon: Icon, pos }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => go(index + dir)}
                className={clsx(
                  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink-900 shadow-lg transition hover:scale-105 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100",
                  pos,
                )}
              >
                <Icon className="size-5" />
              </button>
            ))}
            <span className="absolute right-4 bottom-4 rounded-full bg-ink-900/75 px-3 py-1 text-xs font-semibold text-white" aria-live="polite">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <ul ref={thumbs} className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
          {photos.map((photo, i) => (
            <li key={photo.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={clsx(
                  "relative block h-16 w-24 overflow-hidden rounded-xl ring-2 transition",
                  i === index ? "ring-gold-500" : "opacity-60 ring-transparent hover:opacity-100",
                )}
              >
                <Image src={photo.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
