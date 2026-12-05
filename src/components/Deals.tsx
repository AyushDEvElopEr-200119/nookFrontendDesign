"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Clock, Heart, Lock, MapPin, Star } from "lucide-react";
import { cityChips } from "@/lib/data";
import { getAllHotels, ratingLabel, type Hotel } from "@/lib/hotels";
import { addDays, iso, toQueryString } from "@/lib/query";
import { account, useAccount } from "@/lib/account";

const discount = (h: Hotel) => (h.original ? Math.round((1 - h.price / h.original) * 100) : 0);

/** Time left until local midnight, as hh:mm:ss. Null on the server so the first render matches. */
function useCountdown() {
  const [left, setLeft] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const s = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      setLeft([Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":"));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return left;
}

function HeartButton({ hotel, saved, light = false }: { hotel: Hotel; saved: boolean; light?: boolean }) {
  return (
    <button
      onClick={(e) => {
        const today = new Date();
        account.toggleSave({ id: hotel.id, savedPrice: hotel.price, checkIn: iso(addDays(today, 7)), checkOut: iso(addDays(today, 10)), adults: 2, rooms: 1 });
      }}
      aria-label={saved ? "Remove from my list" : "Save to my list"}
      className={`grid size-9 place-items-center rounded-full backdrop-blur transition hover:scale-110 ${light ? "bg-white/90 text-ink" : "bg-white/15 text-white ring-1 ring-white/30"}`}
    >
      <Heart className={`size-4 ${saved ? "fill-brand text-brand" : ""}`} />
    </button>
  );
}

function DealBadge({ hotel }: { hotel: Hotel }) {
  const d = discount(hotel);
  return d > 0 ? (
    <span className="rounded-full bg-good px-2.5 py-1 text-xs font-bold text-white shadow">−{d}%</span>
  ) : (
    <span className="flex items-center gap-1 rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white shadow">
      <Lock className="size-3" /> Member price
    </span>
  );
}

function Price({ hotel, big = false }: { hotel: Hotel; big?: boolean }) {
  return (
    <p className="text-right leading-none">
      {hotel.original && <span className="block text-xs text-white/60 line-through">${hotel.original}</span>}
      <span className={`font-bold ${big ? "text-4xl" : "text-2xl"}`}>${hotel.price}</span>
      <span className="text-xs text-white/70"> /night</span>
    </p>
  );
}

function OverlayCard({ hotel, saved, featured = false }: { hotel: Hotel; saved: boolean; featured?: boolean }) {
  return (
    <div className={`group relative overflow-hidden rounded-[1.75rem] bg-night text-white ${featured ? "min-h-[420px] md:col-span-2 md:row-span-2 lg:min-h-[520px]" : "min-h-[250px]"}`}>
      <Link href={`/hotel/${hotel.id}`} className="absolute inset-0 block" aria-label={hotel.name}>
      <Image
        src={hotel.images[0]}
        alt={hotel.name}
        fill
        sizes={featured ? "(min-width: 768px) 600px, 100vw" : "(min-width: 1024px) 300px, (min-width: 768px) 50vw, 100vw"}
        className="object-cover transition duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />

      <div className="absolute inset-x-4 top-4 flex flex-wrap gap-2 pr-12">
        <DealBadge hotel={hotel} />
        {featured && <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-night">Deal of the night</span>}
      </div>

      <div className={`absolute inset-x-0 bottom-0 ${featured ? "p-6 md:p-8" : "p-4"}`}>
        <p className="flex items-center gap-1.5 text-xs text-white/75">
          <span className="flex">
            {Array.from({ length: hotel.stars }).map((_, i) => (
              <Star key={i} className="size-3 fill-[#ffc94d] text-[#ffc94d]" />
            ))}
          </span>
          <span className="rounded bg-white/20 px-1.5 py-0.5 font-bold text-white">{hotel.rating.toFixed(1)}</span>
          {featured && <span>{ratingLabel(hotel.rating)} · {hotel.reviews.toLocaleString("en-US")} reviews</span>}
        </p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3 className={`font-semibold leading-tight ${featured ? "text-3xl md:text-4xl" : "truncate text-lg"}`}>{hotel.name}</h3>
            <p className="mt-1 flex items-center gap-1 truncate text-sm text-white/70">
              <MapPin className="size-3.5 shrink-0" /> {hotel.area}, {hotel.city}
            </p>
          </div>
          <Price hotel={hotel} big={featured} />
        </div>
        {featured && (
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-night transition group-hover:bg-brand group-hover:text-white">
            Grab this deal <ArrowRight className="size-4" />
          </span>
        )}
      </div>
      </Link>
      <div className="absolute right-4 top-4 z-10">
        <HeartButton hotel={hotel} saved={saved} light />
      </div>
    </div>
  );
}

export default function Deals() {
  const strip = useRef<HTMLDivElement>(null);
  const [city, setCity] = useState<string>("Near me");
  const { saved: savedStays } = useAccount();
  const saved = new Set(savedStays.map((s) => s.id));
  const left = useCountdown();

  const all = useMemo(() => getAllHotels().filter((h) => h.original || h.memberDeal), []);
  const counts = useMemo(() => Object.fromEntries(cityChips.slice(1).map((c) => [c, all.filter((h) => h.city === c).length])), [all]);

  const list = useMemo(() => {
    const pool = city === "Near me" ? cityChips.slice(1).flatMap((c) => all.filter((h) => h.city === c).slice(0, 2)) : all.filter((h) => h.city === city);
    return [...pool].sort((a, b) => discount(b) - discount(a) || b.rating - a.rating);
  }, [all, city]);

  const [featured, ...rest] = list;
  const grid = rest.slice(0, 4);
  const more = rest.slice(4);
  const avg = list.length ? Math.round(list.reduce((s, h) => s + discount(h), 0) / list.length) : 0;

  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section id="deals" className="relative overflow-hidden bg-gradient-to-b from-cream to-white py-16 md:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Heading */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-ink/5">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-good opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-good" />
              </span>
              Tonight only
              <span className="flex items-center gap-1 font-mono text-brand" suppressHydrationWarning>
                <Clock className="size-3.5" /> {left ?? "--:--:--"}
              </span>
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
              <span className="text-brand">Our top deals</span> for tonight
            </h2>
            <p className="mt-2 text-muted">
              Hand-picked price drops{avg > 0 && <> — on average <b className="text-good">{avg}% off</b></>}, refreshed every night.
            </p>
          </div>
          <Link
            href={`/search?${toQueryString({ city: city === "Near me" ? "London" : city })}`}
            className="group flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand"
          >
            See all deals
            <span className="grid size-6 place-items-center rounded-full bg-white/15 transition group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </Link>
        </div>

        {/* City tabs */}
        <div className="no-scrollbar mt-8 flex gap-1 overflow-x-auto border-b border-ink/10">
          {cityChips.map((c) => {
            const on = city === c;
            return (
              <button
                key={c}
                onClick={() => setCity(c)}
                aria-pressed={on}
                className={`relative shrink-0 px-4 pb-3 pt-1 text-sm transition ${on ? "font-semibold text-ink" : "text-muted hover:text-ink"}`}
              >
                {c}
                {c !== "Near me" && <sup className={`ml-1 text-[10px] ${on ? "text-brand" : "text-muted"}`}>{counts[c]}</sup>}
                {on && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
              </button>
            );
          })}
        </div>

        {/* Bento */}
        {featured && (
          <div key={city} className="mt-8 grid animate-fade-up gap-4 md:grid-cols-4 md:grid-rows-2">
            <OverlayCard hotel={featured} saved={saved.has(featured.id)} featured />
            {grid.map((h) => (
              <OverlayCard key={h.id} hotel={h} saved={saved.has(h.id)} />
            ))}
          </div>
        )}

        {/* More deals strip */}
        {more.length > 0 && (
          <div className="mt-10">
            <div className="flex items-center justify-between">
              <p className="font-semibold">
                More deals {city === "Near me" ? "around the world" : `in ${city}`} <span className="text-muted">· {more.length}</span>
              </p>
              <div className="flex gap-2">
                <button onClick={() => scroll(-1)} aria-label="Previous deals" className="grid size-9 place-items-center rounded-full bg-white shadow ring-1 ring-ink/5 hover:bg-cream">
                  <ChevronLeft className="size-5" />
                </button>
                <button onClick={() => scroll(1)} aria-label="Next deals" className="grid size-9 place-items-center rounded-full bg-white shadow ring-1 ring-ink/5 hover:bg-cream">
                  <ChevronRight className="size-5" />
                </button>
              </div>
            </div>
            <div ref={strip} className="no-scrollbar mt-4 flex snap-x gap-3 overflow-x-auto pb-1">
              {more.map((h) => (
                <Link
                  key={h.id}
                  href={`/hotel/${h.id}`}
                  className="group flex w-[300px] shrink-0 snap-start items-center gap-3 rounded-2xl bg-white p-2 pr-4 shadow-[0_2px_12px_rgba(24,12,6,0.06)] ring-1 ring-ink/5 transition hover:shadow-[0_10px_28px_rgba(24,12,6,0.1)]"
                >
                  <span className="relative size-20 shrink-0 overflow-hidden rounded-xl">
                    <Image src={h.images[0]} alt={h.name} fill sizes="80px" className="object-cover transition duration-500 group-hover:scale-110" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-sm">{h.name}</b>
                    <span className="block truncate text-xs text-muted">
                      {h.area}, {h.city}
                    </span>
                    <span className="mt-1.5 flex items-center justify-between">
                      <span className="text-xs">
                        <b className="text-good">{h.rating.toFixed(1)}</b> <span className="text-muted">{ratingLabel(h.rating)}</span>
                      </span>
                      <span className="text-right leading-none">
                        {h.original && <span className="mr-1 text-[11px] text-muted line-through">${h.original}</span>}
                        <b>${h.price}</b>
                      </span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
