"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Images, MapPin, Star, X } from "lucide-react";
import { ratingLabel, type Hotel } from "@/lib/hotels";
import ShareButton from "./ShareButton";

export default function HeroGallery({ hotel, backHref }: { hotel: Hotel; backHref: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [hero, setHero] = useState(0);
  const images = hotel.images;

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => ((i ?? 0) + 1) % images.length);
      if (e.key === "ArrowLeft") setOpen((i) => ((i ?? 0) - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, images.length]);

  return (
    <>
      <section className="relative isolate h-[72vh] min-h-[460px] max-h-[680px] overflow-hidden bg-night text-white">
        {images.slice(0, 5).map((src, i) => (
          <Image
            key={src + i}
            src={src}
            alt={i === 0 ? hotel.name : ""}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`-z-10 object-cover transition-opacity duration-700 ${i === hero ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/30 to-night/40" />

        <div className="mx-auto flex h-full max-w-[1200px] flex-col px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between">
            <Link href={backHref} className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium backdrop-blur-md hover:bg-white/25">
              <ChevronLeft className="size-4" /> Back to results
            </Link>
            <div className="rounded-full bg-white/15 px-4 py-2 backdrop-blur-md hover:bg-white/25">
              <ShareButton />
            </div>
          </div>

          <div className="mt-auto grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 font-semibold text-ink">
                  {hotel.stars} <Star className="size-3.5 fill-current" /> hotel
                </span>
                <span className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur">
                  <MapPin className="size-3.5" /> {hotel.area}, {hotel.city}
                </span>
              </div>
              <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">{hotel.name}</h1>
              <a href="#reviews" className="mt-4 inline-flex items-center gap-3 rounded-2xl bg-white/10 py-2 pl-2 pr-4 backdrop-blur hover:bg-white/20">
                <span className="grid size-11 place-items-center rounded-xl bg-good text-lg font-bold">{hotel.rating.toFixed(1)}</span>
                <span className="text-sm leading-tight">
                  <b className="block">{ratingLabel(hotel.rating)}</b>
                  <span className="text-white/70">{hotel.reviews.toLocaleString("en-US")} verified reviews</span>
                </span>
              </a>
            </div>

            <div className="flex items-end gap-2">
              {images.slice(0, 4).map((src, i) => (
                <button
                  key={src + i}
                  onMouseEnter={() => setHero(i)}
                  onFocus={() => setHero(i)}
                  onClick={() => setOpen(i)}
                  aria-label={`Open photo ${i + 1}`}
                  className={`relative hidden h-16 w-20 overflow-hidden rounded-xl ring-2 transition sm:block ${i === hero ? "ring-white" : "ring-transparent opacity-70 hover:opacity-100"}`}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
              <button
                onClick={() => setOpen(0)}
                className="flex h-16 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-ink hover:bg-lavender"
              >
                <Images className="size-4" /> {images.length} photos
              </button>
            </div>
          </div>
        </div>
      </section>

      {open !== null && (
        <div className="fixed inset-0 z-[1000] grid bg-night/95 text-white lg:grid-cols-[1fr_320px]" role="dialog" aria-modal="true" aria-label={`${hotel.name} photos`}>
          <div className="relative min-h-0">
            <Image src={images[open]} alt={`${hotel.name} photo ${open + 1}`} fill sizes="100vw" className="object-contain p-6" />
            <button
              onClick={() => setOpen((open - 1 + images.length) % images.length)}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/25"
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              onClick={() => setOpen((open + 1) % images.length)}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 hover:bg-white/25"
            >
              <ChevronRight className="size-6" />
            </button>
            <span className="absolute left-6 top-6 rounded-full bg-white/15 px-3 py-1 text-sm">
              {open + 1} / {images.length}
            </span>
          </div>
          <aside className="hidden overflow-y-auto border-l border-white/10 p-4 lg:block">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold">All photos</p>
              <button onClick={() => setOpen(null)} aria-label="Close photos" className="grid size-9 place-items-center rounded-full hover:bg-white/10">
                <X className="size-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {images.map((src, i) => (
                <button
                  key={src + i}
                  onClick={() => setOpen(i)}
                  className={`relative aspect-square overflow-hidden rounded-xl ${i === open ? "ring-2 ring-white" : "opacity-60 hover:opacity-100"}`}
                >
                  <Image src={src} alt="" fill sizes="150px" className="object-cover" />
                </button>
              ))}
            </div>
          </aside>
          <button onClick={() => setOpen(null)} aria-label="Close photos" className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white/15 lg:hidden">
            <X className="size-5" />
          </button>
        </div>
      )}
    </>
  );
}
