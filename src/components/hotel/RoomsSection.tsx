"use client";

import { useCallback, useState } from "react";
import { BedDouble, Check, Coffee, CreditCard, Maximize, RotateCcw, Users, X } from "lucide-react";
import ImageCarousel from "@/components/ui/ImageCarousel";
import type { Hotel, Room, RoomOption } from "@/lib/hotels";
import { formatDay, money } from "@/lib/query";
import BookingModal, { type BookingSelection } from "./BookingModal";

type RoomFilter = "freeCancellation" | "breakfast" | "payLater";

const FILTERS: { key: RoomFilter; label: string; icon: typeof Coffee }[] = [
  { key: "freeCancellation", label: "Free cancellation", icon: RotateCcw },
  { key: "breakfast", label: "Breakfast", icon: Coffee },
  { key: "payLater", label: "Pay later", icon: CreditCard },
];

function perkList(o: RoomOption) {
  return [
    { on: o.breakfast, yes: "Breakfast included", no: "Room only" },
    { on: o.freeCancellation, yes: "Free cancellation", no: "Non-refundable" },
    { on: o.payLater, yes: "Pay at property", no: "Pay online" },
  ];
}

function RoomCard({
  room,
  nights,
  rooms,
  onReserve,
}: {
  room: Room;
  nights: number;
  rooms: number;
  onReserve: (o: RoomOption) => void;
}) {
  const [picked, setPicked] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const options = showAll ? room.options : room.options.slice(0, 3);
  const sel = room.options[Math.min(picked, room.options.length - 1)];

  return (
    <article className="overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white">
      <div className="grid md:grid-cols-[300px_1fr]">
        <ImageCarousel images={room.images} alt={room.name} sizes="300px" className="h-56 md:h-full md:min-h-[300px]" />

        <div className="p-5">
          <h3 className="text-xl font-semibold">{room.name}</h3>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            {[
              { icon: BedDouble, text: room.bed },
              { icon: Users, text: `Sleeps ${room.sleeps}` },
              { icon: Maximize, text: `${room.size} m²` },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex flex-col items-center gap-1 rounded-xl bg-cream py-2.5">
                <Icon className="size-4 text-brand" /> {text}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">{room.features.join(" · ")}</p>

          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-muted">Choose your rate</p>
          <div role="radiogroup" aria-label={`${room.name} rates`} className="mt-2 space-y-2">
            {options.map((o) => {
              const idx = room.options.indexOf(o);
              const on = idx === picked;
              return (
                <button
                  key={o.title}
                  role="radio"
                  aria-checked={on}
                  onClick={() => setPicked(idx)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${on ? "border-brand bg-lavender/40" : "border-ink/10 hover:border-ink/30"}`}
                >
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-brand" : "border-ink/25"}`}>
                    {on && <span className="size-2.5 rounded-full bg-brand" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      {o.title}
                      {o.nookOnly && <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] text-white">Only on Nook</span>}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px]">
                      {perkList(o).map((p) => (
                        <span key={p.yes} className={`flex items-center gap-1 ${p.on ? "text-good" : "text-muted"}`}>
                          {p.on ? <Check className="size-3" /> : <X className="size-3" />} {p.on ? p.yes : p.no}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    {o.original && <span className="block text-[11px] text-muted line-through">{money(o.original)}</span>}
                    <b>{money(o.price)}</b>
                    <span className="block text-[10px] text-muted">/ night</span>
                  </span>
                </button>
              );
            })}
          </div>
          {room.options.length > 3 && (
            <button onClick={() => setShowAll((v) => !v)} className="mt-2 text-sm font-semibold text-brand">
              {showAll ? "Fewer rates" : `+${room.options.length - 3} more rates`}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 bg-cream/60 px-5 py-4">
        <p className="text-sm">
          <b className="text-lg">{money(sel.price * nights * rooms)}</b>
          <span className="text-muted">
            {" "}
            total · {nights} night{nights > 1 ? "s" : ""}
            {rooms > 1 ? `, ${rooms} rooms` : ""}
          </span>
        </p>
        <button onClick={() => onReserve(sel)} className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand">
          Reserve this room
        </button>
      </div>
    </article>
  );
}

export default function RoomsSection({
  hotel,
  checkIn,
  checkOut,
  nights,
  rooms,
  adults,
  guests,
  bookingBase,
}: {
  hotel: Hotel;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  adults: number;
  guests: number;
  bookingBase: string;
}) {
  const [active, setActive] = useState<RoomFilter[]>([]);
  const [selection, setSelection] = useState<BookingSelection | null>(null);
  const close = useCallback(() => setSelection(null), []);

  const toggle = (k: RoomFilter) => setActive((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]));
  const roomList = hotel.rooms
    .map((r) => ({ ...r, options: r.options.filter((o) => active.every((k) => o[k])) }))
    .filter((r) => r.options.length > 0);

  return (
    <section id="rooms" className="scroll-mt-36 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">Rooms</p>
          <h2 className="mt-1 text-3xl font-semibold">Pick your room</h2>
          <p className="mt-1 text-sm text-muted">
            {formatDay(checkIn, { month: "short", day: "numeric" })} – {formatDay(checkOut, { month: "short", day: "numeric" })} · {rooms} room
            {rooms > 1 ? "s" : ""} · {adults} adult{adults > 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex rounded-full bg-cream p-1">
          {FILTERS.map(({ key, label, icon: Icon }) => {
            const on = active.includes(key);
            return (
              <button
                key={key}
                onClick={() => toggle(key)}
                aria-pressed={on}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${on ? "bg-brand text-white" : "text-ink/70 hover:text-ink"}`}
              >
                <Icon className="size-3.5" /> {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {roomList.length === 0 && (
          <p className="rounded-3xl bg-cream p-10 text-center text-sm text-muted">No rooms match these options. Try removing a filter.</p>
        )}
        {roomList.map((room) => (
          <RoomCard
            key={room.name + active.join()}
            room={room}
            nights={nights}
            rooms={rooms}
            onReserve={(o) =>
              setSelection({
                hotelName: hotel.name,
                title: `${room.name} · ${o.title}`,
                provider: "Nook",
                pricePerNight: o.price,
                perks: perkList(o).filter((p) => p.on).map((p) => p.yes),
                href: (() => {
                  const ri = hotel.rooms.findIndex((r) => r.name === room.name);
                  const oi = hotel.rooms[ri].options.findIndex((x) => x.title === o.title);
                  return `${bookingBase}&room=${ri}&rate=${oi}`;
                })(),
              })
            }
          />
        ))}
      </div>

      {selection && (
        <BookingModal selection={selection} checkIn={checkIn} checkOut={checkOut} nights={nights} rooms={rooms} guests={guests} onClose={close} />
      )}
    </section>
  );
}
