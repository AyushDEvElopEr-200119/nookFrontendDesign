"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, MapPin, Star, TrendingUp } from "lucide-react";
import SearchBar from "./SearchBar";
import { ScoreStars } from "./Stars";
import { destinationImages } from "@/lib/data";
import { toQueryString } from "@/lib/query";

const SLIDE_MS = 6000;

function AppRating({ store, score, count }: { store: "apple" | "google"; score: string; count: string }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-white ${
          store === "apple" ? "bg-sky-500" : "bg-gradient-to-br from-emerald-400 via-sky-400 to-amber-400"
        }`}
      >
        {store === "apple" ? "A" : "▶"}
      </span>
      <div className="leading-tight">
        <p className="flex items-center gap-1 text-lg font-bold">
          {score}
          <Star className="size-4 fill-[#ffc94d] text-[#ffc94d]" />
        </p>
        <p className="text-xs text-white/60">
          {store === "apple" ? "App Store" : "Google Play"} · {count}
        </p>
      </div>
    </div>
  );
}

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = destinationImages[active];

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % destinationImages.length), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, paused]);

  return (
    <section className="relative isolate z-10 bg-night text-white">
      {/* Rotating destination backdrop — clipped on its own layer so dropdowns can extend past the hero */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
      {destinationImages.map((d, i) => (
        <div
          key={d.city}
          aria-hidden={i !== active}
          className={`absolute inset-0 transition-opacity duration-[1400ms] ${i === active ? "opacity-100" : "opacity-0"}`}
        >
          <Image
            src={d.image}
            alt={i === active ? `${d.city}, ${d.country}` : ""}
            fill
            priority={i === 0}
            sizes="100vw"
            className={`object-cover transition-transform duration-[7000ms] ease-out ${i === active ? "scale-110" : "scale-100"}`}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-night/65 via-night/20 to-night/85" />
      <div className="absolute inset-0 bg-gradient-to-r from-night/60 via-night/10 to-transparent" />
      <div className="pointer-events-none absolute -left-40 top-1/3 size-[520px] rounded-full bg-brand/30 blur-[120px]" />
      </div>

      <div className="mx-auto flex min-h-[640px] max-w-[1200px] flex-col px-4 pb-8 pt-14 sm:px-6 md:min-h-[700px] md:pt-20">
        {/* Kicker */}
        <p className="inline-flex animate-fade-up items-center gap-2 self-start rounded-full bg-white/10 px-4 py-1.5 text-sm ring-1 ring-white/20 backdrop-blur-md">
          <BadgeCheck className="size-4 text-gold-light" /> Compare 5 booking sites · No hidden fees
        </p>

        <h1 className="mt-6 max-w-3xl animate-fade-up text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">
          Book smarter,
          <br />
          stay <span className="bg-gradient-to-r from-gold-light via-[#f6e7c3] to-gold bg-clip-text text-transparent">better</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/75">One search checks prices across booking sites, so you always see the lowest price first.</p>

        {/* Search */}
        <div className="relative z-30 mt-9 max-w-[1000px] rounded-[2.2rem] bg-white/10 p-2 ring-1 ring-white/20 backdrop-blur-md">
          <div className="text-ink">
            <SearchBar />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="flex items-center gap-1 text-white/60">
            <TrendingUp className="size-4" /> Trending:
          </span>
          {destinationImages.slice(0, 5).map((d) => (
            <Link
              key={d.city}
              href={`/search?${toQueryString({ city: d.city })}`}
              className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15 backdrop-blur transition hover:bg-white hover:text-night"
            >
              {d.city}
            </Link>
          ))}
        </div>

        {/* Bottom row */}
        <div className="mt-auto grid grid-cols-[minmax(0,1fr)] gap-6 pt-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          {/* Destination switcher */}
          <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <p className="flex items-center gap-1.5 text-sm text-white/70">
              <MapPin className="size-4" /> Now showing <b className="text-white">{slide.city}</b>, {slide.country}
            </p>
            <ol className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {destinationImages.map((d, i) => (
                <li key={d.city} className="shrink-0">
                  <button onClick={() => setActive(i)} aria-label={`Show ${d.city}`} aria-current={i === active} className="group w-24 text-left sm:w-28">
                    <span className="block h-0.5 overflow-hidden rounded-full bg-white/20">
                      <span
                        key={`${active}-${paused}`}
                        className={`block h-full bg-white ${i < active ? "w-full" : i === active ? (paused ? "w-full" : "animate-[grow_6s_linear_forwards]") : "w-0"}`}
                      />
                    </span>
                    <span className={`mt-2 block text-xs ${i === active ? "text-white" : "text-white/50 group-hover:text-white/80"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`block text-sm font-semibold ${i === active ? "text-white" : "text-white/50 group-hover:text-white/80"}`}>{d.city}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* Ratings */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-3xl bg-white/10 px-6 py-4 ring-1 ring-white/20 backdrop-blur-md">
            <AppRating store="apple" score="4.8" count="12,700 reviews" />
            <span className="hidden h-10 w-px bg-white/20 sm:block" />
            <div className="leading-tight">
              <p className="flex items-center gap-2 text-lg font-bold">
                Excellent <ScoreStars size="size-4" />
              </p>
              <p className="text-xs text-white/60">4.4/5 · 32,900 reviews</p>
            </div>
            <span className="hidden h-10 w-px bg-white/20 sm:block" />
            <AppRating store="google" score="4.7" count="15,700 reviews" />
          </div>
        </div>
      </div>
    </section>
  );
}
