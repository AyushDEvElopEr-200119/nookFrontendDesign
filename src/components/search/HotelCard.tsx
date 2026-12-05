"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Coffee, CreditCard, Heart, Lock, MapPin, RotateCcw, Sparkles, Star } from "lucide-react";
import ImageCarousel from "@/components/ui/ImageCarousel";
import ProviderName from "@/components/ui/ProviderName";
import { ratingLabel, type Hotel } from "@/lib/hotels";
import { money } from "@/lib/query";

type CardProps = {
  hotel: Hotel;
  href: string;
  mult: number;
  priceSuffix: string;
  saved: boolean;
  active: boolean;
  onSave: () => void;
  onHover: (id: string | null) => void;
};

export default function HotelCard({ hotel, href, mult, priceSuffix, saved, active, onSave, onHover }: CardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [compare, setCompare] = useState(false);
  const best = hotel.offers[0];
  const locked = hotel.memberDeal && !unlocked;
  const price = (hotel.memberDeal && unlocked ? Math.round(best.price * 0.9) : best.price) * mult;
  const original = hotel.original ? hotel.original * mult : hotel.memberDeal ? best.price * mult : undefined;
  const perks = [
    best.freeCancellation && { icon: RotateCcw, label: "Free cancellation" },
    best.breakfast && { icon: Coffee, label: "Breakfast" },
    best.payLater && { icon: CreditCard, label: "Pay later" },
  ].filter(Boolean) as { icon: typeof Coffee; label: string }[];

  return (
    <article
      id={`hotel-${hotel.id}`}
      onMouseEnter={() => onHover(hotel.id)}
      onMouseLeave={() => onHover(null)}
      className={`group flex flex-col rounded-[1.75rem] bg-white p-2 transition ${
        active ? "shadow-[0_0_0_2px_var(--color-brand),0_12px_32px_rgba(11,75,65,0.18)]" : "shadow-[0_2px_14px_rgba(24,12,6,0.06)] hover:shadow-[0_14px_36px_rgba(24,12,6,0.12)]"
      }`}
    >
      <div className="relative">
        <Link href={href} aria-label={hotel.name}>
          <ImageCarousel images={hotel.images.slice(0, 6)} alt={hotel.name} sizes="(min-width: 1280px) 360px, (min-width: 640px) 45vw, 100vw" className="aspect-[4/3] rounded-[1.4rem]" />
        </Link>
        {(hotel.original || hotel.memberDeal) && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand shadow">
            <Sparkles className="size-3" /> {hotel.memberDeal ? "Member deal" : "Great deal"}
          </span>
        )}
        <button
          onClick={onSave}
          aria-label={saved ? "Remove from my list" : "Save to my list"}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/95 shadow transition hover:scale-110"
        >
          <Heart className={`size-4 ${saved ? "fill-brand text-brand" : ""}`} />
        </button>
        <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1 text-xs text-white backdrop-blur">
          <b className="rounded-full bg-good px-1.5">{hotel.rating.toFixed(1)}</b>
          {ratingLabel(hotel.rating)} · {hotel.reviews.toLocaleString("en-US")}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
        <div className="flex items-start justify-between gap-2">
          <Link href={href} className="font-semibold leading-snug hover:text-brand">
            {hotel.name}
          </Link>
          <span className="flex shrink-0 items-center gap-0.5 pt-0.5 text-xs font-semibold text-amber-500">
            {hotel.stars} <Star className="size-3 fill-current" />
          </span>
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
          <MapPin className="size-3" /> {hotel.area} · {hotel.distanceKm} km to center
        </p>

        {perks.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {perks.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-1 rounded-full bg-good/10 px-2 py-0.5 text-[11px] font-medium text-good">
                <Icon className="size-3" /> {label}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="text-xs text-muted">
            via <ProviderName name={best.provider} className="text-sm" />
          </div>
          <div className="text-right leading-tight">
            {original && <span className="mr-1 text-xs text-muted line-through">{money(original)}</span>}
            <span className={`text-xl font-bold ${locked ? "select-none text-brand blur-[5px]" : hotel.memberDeal ? "text-brand" : ""}`}>
              {money(locked ? Math.round(best.price * 0.9) * mult : price)}
            </span>
            <span className="block text-[11px] text-muted">{priceSuffix}</span>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            onClick={() => setCompare((c) => !c)}
            aria-expanded={compare}
            className="flex flex-1 items-center justify-center gap-1 rounded-full border border-ink/15 py-2 text-xs font-semibold hover:border-ink/40"
          >
            Compare {hotel.offers.length} prices <ChevronDown className={`size-3.5 transition ${compare ? "rotate-180" : ""}`} />
          </button>
          {locked ? (
            <button onClick={() => setUnlocked(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand py-2 text-xs font-semibold text-white hover:bg-brand-dark">
              <Lock className="size-3.5" /> Unlock price
            </button>
          ) : (
            <Link href={href} className="flex flex-1 items-center justify-center gap-1 rounded-full bg-ink py-2 text-xs font-semibold text-white transition hover:bg-brand">
              View deal <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>

        {compare && (
          <ul className="mt-3 space-y-1.5 animate-fade-up">
            {hotel.offers.map((o, i) => (
              <li key={o.provider}>
                <Link
                  href={`${href}#book`}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm transition hover:bg-lavender ${i === 0 ? "bg-lavender/70" : "bg-cream"}`}
                >
                  <ProviderName name={o.provider} />
                  <span className="flex items-center gap-2">
                    {i > 0 && <span className="text-[11px] text-muted">+{money((o.price - best.price) * mult)}</span>}
                    <b>{money(o.price * mult)}</b>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

/** Compact horizontal card used on the map view carousel. */
export function MiniCard({ hotel, href, mult, priceSuffix, active }: { hotel: Hotel; href: string; mult: number; priceSuffix: string; active: boolean }) {
  return (
    <Link
      id={`mini-${hotel.id}`}
      href={href}
      className={`flex w-80 shrink-0 snap-center gap-3 rounded-2xl bg-white p-2 shadow-lg transition ${active ? "ring-2 ring-brand" : ""}`}
    >
      <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-lavender">
        <Image src={hotel.images[0]} alt={hotel.name} fill sizes="96px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <p className="truncate text-sm font-semibold">{hotel.name}</p>
        <p className="truncate text-xs text-muted">{hotel.area}</p>
        <p className="mt-1 flex items-center gap-1 text-xs">
          <b className="rounded bg-good px-1 text-white">{hotel.rating.toFixed(1)}</b> {ratingLabel(hotel.rating)}
        </p>
        <p className="mt-auto text-right">
          <b>{money(hotel.price * mult)}</b> <span className="text-[11px] text-muted">{priceSuffix}</span>
        </p>
      </div>
    </Link>
  );
}

/** Wide horizontal card for the list view: photo · details · price panel. */
export function ListCard({ hotel, href, mult, priceSuffix, saved, active, onSave, onHover }: CardProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [compare, setCompare] = useState(false);
  const best = hotel.offers[0];
  const locked = hotel.memberDeal && !unlocked;
  const price = (hotel.memberDeal && unlocked ? Math.round(best.price * 0.9) : best.price) * mult;
  const original = hotel.original ? hotel.original * mult : hotel.memberDeal ? best.price * mult : undefined;
  const save = original && !locked ? Math.round((1 - price / original) * 100) : 0;
  const perks = [
    best.freeCancellation && { icon: RotateCcw, label: "Free cancellation" },
    best.breakfast && { icon: Coffee, label: "Breakfast included" },
    best.payLater && { icon: CreditCard, label: "Pay later" },
  ].filter(Boolean) as { icon: typeof Coffee; label: string }[];

  return (
    <article
      id={`hotel-${hotel.id}`}
      onMouseEnter={() => onHover(hotel.id)}
      onMouseLeave={() => onHover(null)}
      className={`grid overflow-hidden rounded-[1.75rem] bg-white p-2 transition md:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)_230px] ${
        active ? "shadow-[0_0_0_2px_var(--color-brand),0_12px_32px_rgba(11,75,65,0.16)]" : "shadow-[0_2px_14px_rgba(24,12,6,0.06)] hover:shadow-[0_14px_36px_rgba(24,12,6,0.12)]"
      }`}
    >
      {/* Photo */}
      <div className="relative">
        <Link href={href} aria-label={hotel.name}>
          <ImageCarousel images={hotel.images.slice(0, 6)} alt={hotel.name} sizes="(min-width: 768px) 300px, 100vw" className="aspect-[4/3] rounded-[1.4rem] md:aspect-auto md:h-full md:min-h-[230px]" />
        </Link>
        {(hotel.original || hotel.memberDeal) && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-brand shadow">
            <Sparkles className="size-3" /> {hotel.memberDeal ? "Member deal" : "Great deal"}
          </span>
        )}
        <button
          onClick={onSave}
          aria-label={saved ? "Remove from my list" : "Save to my list"}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/95 shadow transition hover:scale-110"
        >
          <Heart className={`size-4 ${saved ? "fill-brand text-brand" : ""}`} />
        </button>
      </div>

      {/* Details */}
      <div className="flex min-w-0 flex-col px-3 pb-2 pt-3 md:px-5 md:py-3">
        <div className="flex items-center gap-1 text-amber-500">
          {Array.from({ length: hotel.stars }).map((_, i) => (
            <Star key={i} className="size-3.5 fill-current" />
          ))}
          <span className="ml-1 text-xs font-medium text-muted">{hotel.stars}-star hotel</span>
        </div>
        <Link href={href} className="mt-1 text-xl font-semibold leading-snug hover:text-brand">
          {hotel.name}
        </Link>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{hotel.area}, {hotel.city} · {hotel.distanceKm} km to center</span>
        </p>

        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-lg bg-good px-2 py-1 text-sm font-bold text-white">{hotel.rating.toFixed(1)}</span>
          <span className="text-sm leading-tight">
            <b className="block">{ratingLabel(hotel.rating)}</b>
            <span className="text-xs text-muted">{hotel.reviews.toLocaleString("en-US")} reviews</span>
          </span>
        </div>

        {perks.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {perks.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-1 rounded-full bg-good/10 px-2.5 py-1 text-xs font-medium text-good">
                <Icon className="size-3.5" /> {label}
              </span>
            ))}
          </div>
        )}

        <p className="mt-3 text-xs text-muted">
          {hotel.amenities.slice(0, 5).join(" · ")}
          {hotel.amenities.length > 5 && ` · +${hotel.amenities.length - 5} more`}
        </p>

        <button
          onClick={() => setCompare((c) => !c)}
          aria-expanded={compare}
          className="mt-auto flex w-fit items-center gap-1 pt-3 text-sm font-semibold text-brand hover:underline"
        >
          Compare {hotel.offers.length} prices <ChevronDown className={`size-4 transition ${compare ? "rotate-180" : ""}`} />
        </button>
        {compare && (
          <div className="mt-2 grid animate-fade-up grid-cols-2 gap-2 sm:grid-cols-3">
            {hotel.offers.map((o, i) => (
              <Link
                key={o.provider}
                href={`${href}#book`}
                className={`rounded-xl px-3 py-2 text-sm transition hover:bg-lavender ${i === 0 ? "bg-lavender/70 ring-1 ring-brand/30" : "bg-cream"}`}
              >
                <ProviderName name={o.provider} className="block truncate text-xs" />
                <b>{money(o.price * mult)}</b>
                {i > 0 && <span className="ml-1 text-[11px] text-muted">+{money((o.price - best.price) * mult)}</span>}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Price panel */}
      <div className="flex flex-col justify-end gap-3 rounded-[1.4rem] bg-cream p-4 md:col-span-2 md:flex-row md:items-end md:justify-between xl:col-span-1 xl:flex-col xl:items-stretch xl:justify-end">
        <div className="xl:text-right">
          {save > 0 && <span className="mb-1 inline-block rounded-full bg-good px-2 py-0.5 text-[11px] font-bold text-white">Save {save}%</span>}
          <p className="text-xs text-muted">
            Best price via <ProviderName name={best.provider} className="text-sm" />
          </p>
          <p className="mt-1 leading-tight">
            {original && <span className="mr-1.5 text-sm text-muted line-through">{money(original)}</span>}
            <span className={`text-3xl font-bold ${locked ? "select-none text-brand blur-[6px]" : hotel.memberDeal ? "text-brand" : ""}`}>
              {money(locked ? Math.round(best.price * 0.9) * mult : price)}
            </span>
          </p>
          <p className="text-xs text-muted">{priceSuffix} · incl. taxes</p>
        </div>
        <div className="flex gap-2 xl:flex-col">
          {locked ? (
            <button onClick={() => setUnlocked(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">
              <Lock className="size-4" /> Unlock price
            </button>
          ) : (
            <Link href={href} className="flex flex-1 items-center justify-center gap-1 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">
              View deal <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
