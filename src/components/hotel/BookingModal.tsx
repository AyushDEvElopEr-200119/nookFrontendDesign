"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CalendarDays, Check, ExternalLink, Users, X } from "lucide-react";
import { formatDay, money } from "@/lib/query";

export type BookingSelection = {
  hotelName: string;
  title: string;
  provider: string;
  pricePerNight: number;
  perks: string[];
  href: string;
};

export default function BookingModal({
  selection,
  checkIn,
  checkOut,
  nights,
  rooms,
  guests,
  onClose,
}: {
  selection: BookingSelection;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  guests: number;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const subtotal = selection.pricePerNight * nights * rooms;
  const taxes = Math.round(subtotal * 0.12);
  const isNook = selection.provider === "Nook";

  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-ink/40 sm:items-center sm:p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Review your booking"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">Review your stay</p>
            <h2 className="mt-1 text-xl font-semibold">{selection.hotelName}</h2>
            <p className="text-sm text-muted">{selection.title}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-cream">
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-cream p-4 text-sm">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-brand" />
            <span>
              <span className="block text-xs text-muted">Check-in</span>
              {formatDay(checkIn)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-brand" />
            <span>
              <span className="block text-xs text-muted">Check-out</span>
              {formatDay(checkOut)}
            </span>
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <Users className="size-4 text-brand" />
            {guests} guests · {rooms} room{rooms > 1 ? "s" : ""} · {nights} night{nights > 1 ? "s" : ""}
          </div>
        </div>

        {selection.perks.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {selection.perks.map((p) => (
              <li key={p} className="flex items-center gap-2 text-sm text-good">
                <Check className="size-4" /> {p}
              </li>
            ))}
          </ul>
        )}

        <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">
              {money(selection.pricePerNight)} × {nights} night{nights > 1 ? "s" : ""}
              {rooms > 1 ? ` × ${rooms} rooms` : ""}
            </dt>
            <dd>{money(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Taxes & fees (est.)</dt>
            <dd>{money(taxes)}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{money(subtotal + taxes)}</dd>
          </div>
        </dl>

        <Link
          href={selection.href}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-semibold text-white hover:bg-brand-dark"
        >
          {isNook ? "Continue to book" : `Continue with ${selection.provider}`}
          {!isNook && <ExternalLink className="size-4" />}
        </Link>
        <p className="mt-3 text-center text-xs text-muted">You won&apos;t be charged yet.</p>
      </div>
    </div>
  );
}
