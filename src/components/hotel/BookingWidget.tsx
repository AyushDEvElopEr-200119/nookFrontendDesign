"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { BellRing, CalendarDays, Coffee, CreditCard, Lock, RotateCcw, Sparkles, Users } from "lucide-react";
import ProviderName from "@/components/ui/ProviderName";
import type { Hotel } from "@/lib/hotels";
import { account, useAccount } from "@/lib/account";
import { formatDay, money } from "@/lib/query";
import BookingModal, { type BookingSelection } from "./BookingModal";

export default function BookingWidget({
  hotel,
  checkIn,
  checkOut,
  nights,
  rooms,
  guests,
  bookingBase,
}: {
  hotel: Hotel;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  guests: number;
  bookingBase: string;
}) {
  const [picked, setPicked] = useState(0);
  const { saved: savedStays } = useAccount();
  const saved = savedStays.some((s) => s.id === hotel.id);
  const [selection, setSelection] = useState<BookingSelection | null>(null);
  const close = useCallback(() => setSelection(null), []);
  const offer = hotel.offers[picked];
  const total = offer.price * nights * rooms;
  const perks = (o: Hotel["offers"][number]) =>
    [o.breakfast && "Breakfast included", o.freeCancellation && "Free cancellation", o.payLater && "Pay later"].filter(Boolean) as string[];

  return (
    <div id="book" className="scroll-mt-36 overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_rgba(24,12,6,0.14)] ring-1 ring-ink/5">
      <div className="bg-gradient-to-br from-brand to-brand-dark p-6 text-white">
        {hotel.original && (
          <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
            <Sparkles className="size-3" /> Save {Math.round((1 - hotel.price / hotel.original) * 100)}% tonight
          </span>
        )}
        <p className="flex items-baseline gap-2">
          <span className="text-4xl font-bold">{money(offer.price)}</span>
          <span className="text-sm text-white/75">/ night</span>
          {hotel.original && picked === 0 && <span className="text-sm text-white/60 line-through">{money(hotel.original)}</span>}
        </p>
        <p className="mt-1 text-xs text-white/70">Incl. taxes & fees · lowest of {hotel.offers.length} sites</p>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-ink/10 text-sm">
          <div className="border-b border-r border-ink/10 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <CalendarDays className="size-3" /> Check-in
            </p>
            <p className="mt-0.5 font-medium">{formatDay(checkIn)}</p>
          </div>
          <div className="border-b border-ink/10 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <CalendarDays className="size-3" /> Check-out
            </p>
            <p className="mt-0.5 font-medium">{formatDay(checkOut)}</p>
          </div>
          <div className="col-span-2 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <Users className="size-3" /> Guests
            </p>
            <p className="mt-0.5 font-medium">
              {guests} guests · {rooms} room{rooms > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-muted">Compare prices</p>
        <div role="radiogroup" aria-label="Choose a provider" className="mt-2 space-y-2">
          {hotel.offers.map((o, i) => {
            const on = i === picked;
            return (
              <button
                key={o.provider}
                role="radio"
                aria-checked={on}
                onClick={() => setPicked(i)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition ${on ? "border-brand bg-lavender/50" : "border-ink/10 hover:border-ink/30"}`}
              >
                <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-brand" : "border-ink/25"}`}>
                  {on && <span className="size-2.5 rounded-full bg-brand" />}
                </span>
                <span className="min-w-0 flex-1">
                  <ProviderName name={o.provider} className="text-sm" />
                  <span className="mt-0.5 flex gap-2 text-muted">
                    <Coffee className={`size-3.5 ${o.breakfast ? "text-good" : "opacity-30"}`} aria-label={o.breakfast ? "Breakfast included" : "No breakfast"} />
                    <RotateCcw className={`size-3.5 ${o.freeCancellation ? "text-good" : "opacity-30"}`} aria-label={o.freeCancellation ? "Free cancellation" : "Non-refundable"} />
                    <CreditCard className={`size-3.5 ${o.payLater ? "text-good" : "opacity-30"}`} aria-label={o.payLater ? "Pay later" : "Pay online"} />
                  </span>
                </span>
                <span className="text-right">
                  <b>{money(o.price)}</b>
                  {i === 0 && <span className="block text-[10px] font-semibold text-good">Lowest</span>}
                </span>
              </button>
            );
          })}
        </div>

        {perks(offer).length > 0 && <p className="mt-3 text-xs text-good">{perks(offer).join(" · ")}</p>}

        <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink/15 pt-4 text-sm">
          <span className="text-muted">
            {money(offer.price)} × {nights} night{nights > 1 ? "s" : ""}
            {rooms > 1 ? ` × ${rooms}` : ""}
          </span>
          <b className="text-lg">{money(total)}</b>
        </div>

        <button
          onClick={() =>
            setSelection({
              hotelName: hotel.name,
              title: `Best available room via ${offer.provider}`,
              provider: offer.provider,
              pricePerNight: offer.price,
              perks: perks(offer),
              href: `${bookingBase}&offer=${picked}`,
            })
          }
          className="mt-4 w-full rounded-2xl bg-ink py-3.5 font-semibold text-white transition hover:bg-brand"
        >
          {offer.provider === "Nook" ? "Book with Nook" : `View deal on ${offer.provider}`}
        </button>

        <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-2xl bg-cream p-3 text-sm">
          <BellRing className={`size-5 ${saved ? "text-brand" : "text-muted"}`} />
          <span className="flex-1">
            <b className="block">Save & track price</b>
            <span className="text-xs text-muted">{saved ? <>Tracking in <Link href="/user/alerts" className="font-semibold text-brand underline">My list</Link></> : "We’ll tell you if it changes."}</span>
          </span>
          <input type="checkbox" className="peer sr-only" checked={saved} onChange={() => account.toggleSave({ id: hotel.id, savedPrice: offer.price, checkIn, checkOut, adults: Math.max(1, guests), rooms })} />
          <span className="relative h-6 w-11 rounded-full bg-ink/20 transition peer-checked:bg-brand after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
        </label>

        <Link href="/signin" className="mt-3 flex w-full items-center justify-center gap-2 text-sm font-semibold text-brand hover:underline">
          <Lock className="size-4" /> Sign in to see member prices
        </Link>
      </div>

      {selection && (
        <BookingModal selection={selection} checkIn={checkIn} checkOut={checkOut} nights={nights} rooms={rooms} guests={guests} onClose={close} />
      )}
    </div>
  );
}
