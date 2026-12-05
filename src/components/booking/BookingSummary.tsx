"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  CreditCard,
  Hotel as HotelIcon,
  Lock,
  Mail,
  MapPin,
  Moon,
  Plane,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
  Users,
  X,
} from "lucide-react";
import ProviderName from "@/components/ui/ProviderName";
import { ratingLabel } from "@/lib/hotels";
import { addDays, formatDay, iso, money, type SearchQuery } from "@/lib/query";

export type StaySelection = {
  roomName: string;
  rateName: string;
  provider: string;
  pricePerNight: number;
  original?: number;
  breakfast: boolean;
  freeCancellation: boolean;
  payLater: boolean;
  image: string;
  specs: string[];
};

type HotelInfo = {
  id: string;
  name: string;
  city: string;
  country: string;
  area: string;
  address: string;
  stars: number;
  rating: number;
  reviews: number;
  image: string;
};

const ARRIVALS = ["I don't know yet", "12:00 – 14:00", "14:00 – 16:00", "16:00 – 18:00", "18:00 – 20:00", "20:00 – 22:00", "After 22:00"];
const REQUESTS = ["Quiet room", "High floor", "Twin beds", "Early check-in", "Celebrating something"];
const COUNTRIES = ["United Kingdom", "United States", "United Arab Emirates", "Oman", "France", "Germany", "India", "Singapore", "Türkiye", "Other"];
const PROMO = "NOOK10";

const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/10";

function Card({ n, title, subtitle, children }: { n?: number; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.75rem] border border-ink/10 bg-white p-5 sm:p-7">
      <div className="flex items-start gap-3">
        {n !== undefined && (
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-lavender text-sm font-bold text-brand">{n}</span>
        )}
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Steps({ done }: { done: boolean }) {
  const steps = ["Choose room", "Your details", "Confirmed"];
  const current = done ? 2 : 1;
  return (
    <ol className="flex items-center gap-2 text-xs sm:text-sm">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${
              i < current || done ? "bg-good text-white" : i === current ? "bg-white text-night" : "bg-white/15 text-white/60"
            }`}
          >
            {i < current || done ? <Check className="size-3.5" /> : i + 1}
          </span>
          <span className={`whitespace-nowrap ${i === current ? "font-semibold" : "hidden text-white/60 sm:inline"}`}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-white/25 sm:w-10" />}
        </li>
      ))}
    </ol>
  );
}

export default function BookingSummary({
  hotel,
  selection: sel,
  query,
  nights,
  hotelHref,
}: {
  hotel: HotelInfo;
  selection: StaySelection;
  query: SearchQuery;
  nights: number;
  hotelHref: string;
}) {
  const guests = query.adults + query.children;
  const rooms = query.rooms;

  const [extras, setExtras] = useState<string[]>([]);
  const [requests, setRequests] = useState<string[]>([]);
  const [pay, setPay] = useState<"now" | "later">(sel.payLater ? "later" : "now");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<null | "ok" | "bad">(null);
  const [guest, setGuest] = useState({ first: "", last: "", email: "" });
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const EXTRAS = [
    { key: "transfer", icon: Plane, title: "Airport transfer", desc: "Private car, one way", price: 35 },
    { key: "late", icon: Clock, title: "Late check-out", desc: "Stay until 16:00", price: 25 },
    ...(sel.breakfast ? [] : [{ key: "breakfast", icon: Coffee, title: "Add breakfast", desc: `$12 per guest, per night`, price: 12 * guests * nights }]),
    { key: "spa", icon: Sparkles, title: "Welcome spa pass", desc: "One day, for two", price: 40 },
  ];

  const roomSubtotal = sel.pricePerNight * nights * rooms;
  const memberSaving = sel.original ? (sel.original - sel.pricePerNight) * nights * rooms : 0;
  const extrasList = EXTRAS.filter((e) => extras.includes(e.key));
  const extrasTotal = extrasList.reduce((s, e) => s + e.price, 0);
  const promoOff = promo === "ok" ? Math.round(roomSubtotal * 0.1) : 0;
  const taxes = Math.round((roomSubtotal - promoOff) * 0.12);
  const total = roomSubtotal - promoOff + extrasTotal + taxes;
  const freeUntil = formatDay(iso(addDays(new Date(query.checkIn), -2)), { weekday: "short", month: "short", day: "numeric" });
  const isNook = sel.provider === "Nook";

  const toggle = (list: string[], set: (v: string[]) => void, k: string) => set(list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);

  const applyPromo = () => setPromo(promoInput.trim().toUpperCase() === PROMO ? "ok" : "bad");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const seed = [...`${hotel.id}${query.checkIn}${guest.email}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    setConfirmed(`NK-${seed.toString(36).toUpperCase().slice(0, 6).padStart(6, "0")}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const header = (
    <div className="relative overflow-hidden bg-night text-white">
      <Image src={hotel.image} alt="" fill priority sizes="100vw" className="object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-r from-night via-night/90 to-night/40" />
      <div className="relative mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
        {!confirmed && (
          <Link href={hotelHref} className="mb-5 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white">
            <ArrowLeft className="size-4" /> Back to {hotel.name}
          </Link>
        )}
        <Steps done={!!confirmed} />
        <h1 className="mt-5 text-3xl font-semibold sm:text-4xl">
          {confirmed ? (
            <>
              You&apos;re all set{guest.first ? `, ${guest.first}` : ""}! <span className="text-gold-light">See you in {hotel.city}.</span>
            </>
          ) : (
            <>
              Almost there. <span className="text-gold-light">Review your stay.</span>
            </>
          )}
        </h1>
      </div>
    </div>
  );

  /* ---------------- Price breakdown (shared) ---------------- */
  const breakdown = (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between gap-3">
        <dt className="text-muted">
          {money(sel.pricePerNight)} × {nights} night{nights > 1 ? "s" : ""}
          {rooms > 1 ? ` × ${rooms} rooms` : ""}
        </dt>
        <dd>{money(roomSubtotal)}</dd>
      </div>
      {memberSaving > 0 && (
        <div className="flex justify-between gap-3 text-good">
          <dt className="flex items-center gap-1">
            <Tag className="size-3.5" /> You save vs. usual price
          </dt>
          <dd>−{money(memberSaving)}</dd>
        </div>
      )}
      {promoOff > 0 && (
        <div className="flex justify-between gap-3 text-good">
          <dt>Promo {PROMO} (10% off room)</dt>
          <dd>−{money(promoOff)}</dd>
        </div>
      )}
      {extrasList.map((e) => (
        <div key={e.key} className="flex justify-between gap-3">
          <dt className="text-muted">{e.title}</dt>
          <dd>{money(e.price)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-3">
        <dt className="text-muted">Taxes & fees (est.)</dt>
        <dd>{money(taxes)}</dd>
      </div>
      <div className="flex items-end justify-between gap-3 border-t border-dashed border-ink/15 pt-3">
        <dt className="font-semibold">Total</dt>
        <dd className="text-right">
          <span className="block text-2xl font-bold">{money(total)}</span>
          <span className="text-xs text-muted">{pay === "later" ? "Pay at the property" : "Charged at booking"}</span>
        </dd>
      </div>
    </dl>
  );

  /* ---------------- Confirmation view ---------------- */
  if (confirmed) {
    return (
      <>
        {header}
        <div className="mx-auto max-w-[900px] px-4 py-10 sm:px-6">
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_rgba(24,12,6,0.12)] ring-1 ring-ink/5">
            <div className="flex flex-col items-center gap-3 bg-gradient-to-br from-lavender to-cream px-6 py-10 text-center">
              <span className="grid size-16 animate-fade-up place-items-center rounded-full bg-good text-white shadow-lg">
                <CheckCircle2 className="size-9" />
              </span>
              <p className="text-sm text-muted">Booking reference</p>
              <p className="font-mono text-3xl font-bold tracking-[0.2em]">{confirmed}</p>
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <Mail className="size-4" /> Confirmation sent to <b className="text-ink">{guest.email}</b>
              </p>
            </div>

            {/* Ticket */}
            <div className="relative grid gap-6 p-6 sm:grid-cols-[180px_1fr] sm:p-8">
              <span className="absolute -left-3 top-0 size-6 -translate-y-1/2 rounded-full bg-[#f7f5f4]" />
              <span className="absolute -right-3 top-0 size-6 -translate-y-1/2 rounded-full bg-[#f7f5f4]" />
              <div className="relative h-40 overflow-hidden rounded-2xl sm:h-full">
                <Image src={sel.image} alt={sel.roomName} fill sizes="180px" className="object-cover" />
              </div>
              <div>
                <p className="text-xl font-semibold">{hotel.name}</p>
                <p className="flex items-center gap-1 text-sm text-muted">
                  <MapPin className="size-3.5" /> {hotel.address}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                  {[
                    { l: "Check-in", v: formatDay(query.checkIn), s: "from 14:00" },
                    { l: "Check-out", v: formatDay(query.checkOut), s: "before 12:00" },
                    { l: "Guests", v: `${guests} guest${guests > 1 ? "s" : ""}`, s: `${rooms} room${rooms > 1 ? "s" : ""}` },
                    { l: "Total", v: money(total), s: pay === "later" ? "pay at hotel" : "paid" },
                  ].map((x) => (
                    <div key={x.l} className="rounded-2xl bg-cream p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{x.l}</p>
                      <p className="font-semibold">{x.v}</p>
                      <p className="text-xs text-muted">{x.s}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm">
                  <b>{sel.roomName}</b> · {sel.rateName} · via <ProviderName name={sel.provider} className="text-sm" />
                </p>
                {extrasList.length > 0 && <p className="mt-1 text-sm text-muted">Extras: {extrasList.map((e) => e.title).join(", ")}</p>}
                {requests.length > 0 && <p className="mt-1 text-sm text-muted">Requests: {requests.join(", ")}</p>}
              </div>
            </div>

            <div className="border-t border-ink/10 p-6 sm:p-8">
              <p className="font-semibold">What happens next</p>
              <ol className="mt-4 grid gap-4 sm:grid-cols-3">
                {[
                  { icon: Mail, t: "Check your inbox", s: "Your confirmation and receipt are on the way." },
                  {
                    icon: RotateCcw,
                    t: sel.freeCancellation ? "Plans changed?" : "Non-refundable",
                    s: sel.freeCancellation ? `Cancel for free until ${freeUntil}.` : "This rate can't be cancelled or refunded.",
                  },
                  { icon: Building2, t: "At the front desk", s: "Bring a photo ID and the card you booked with." },
                ].map(({ icon: Icon, t, s }) => (
                  <li key={t} className="flex gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lavender text-brand">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-sm">
                      <b className="block">{t}</b>
                      <span className="text-muted">{s}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-ink/10 bg-cream/60 p-6 sm:px-8">
              <button onClick={() => window.print()} className="flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">
                <Printer className="size-4" /> Print confirmation
              </button>
              <Link href={hotelHref} className="rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-semibold hover:border-ink/40">
                View hotel
              </Link>
              <Link href="/" className="rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-semibold hover:border-ink/40">
                Plan another trip
              </Link>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted">Demo booking — no reservation was made and no payment was taken.</p>
        </div>
      </>
    );
  }

  /* ---------------- Review & details view ---------------- */
  return (
    <>
      {header}
      <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-8 px-4 py-8 pb-28 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:pb-12">
        <form id="booking-form" onSubmit={submit} className="min-w-0 space-y-6">
          {/* Stay */}
          <Card title="Your stay" subtitle={`${hotel.name} · ${hotel.area}, ${hotel.city}`}>
            <div className="grid items-center gap-3 rounded-2xl bg-night p-5 text-white sm:grid-cols-[1fr_auto_1fr]">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-white/60">Check-in</p>
                <p className="text-lg font-semibold">{formatDay(query.checkIn)}</p>
                <p className="text-xs text-white/60">From 14:00</p>
              </div>
              <span className="flex items-center gap-1.5 justify-self-start rounded-full bg-white/10 px-3 py-1.5 text-sm sm:justify-self-center">
                <Moon className="size-4" /> {nights} night{nights > 1 ? "s" : ""}
              </span>
              <div className="sm:text-right">
                <p className="text-[11px] uppercase tracking-widest text-white/60">Check-out</p>
                <p className="text-lg font-semibold">{formatDay(query.checkOut)}</p>
                <p className="text-xs text-white/60">Before 12:00</p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-[160px_1fr]">
              <div className="relative h-36 overflow-hidden rounded-2xl sm:h-full">
                <Image src={sel.image} alt={sel.roomName} fill sizes="160px" className="object-cover" />
              </div>
              <div>
                <p className="text-lg font-semibold">{sel.roomName}</p>
                <p className="text-sm text-muted">
                  {sel.rateName} · via <ProviderName name={sel.provider} className="text-sm" />
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {sel.specs.map((s) => (
                    <span key={s} className="flex items-center gap-1 rounded-full bg-cream px-3 py-1">
                      <BedDouble className="size-3.5 text-brand" /> {s}
                    </span>
                  ))}
                  <span className="flex items-center gap-1 rounded-full bg-cream px-3 py-1">
                    <Users className="size-3.5 text-brand" /> {guests} guest{guests > 1 ? "s" : ""} · {rooms} room{rooms > 1 ? "s" : ""}
                  </span>
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {[
                    { on: sel.breakfast, yes: "Breakfast included", no: "Room only" },
                    { on: sel.freeCancellation, yes: "Free cancellation", no: "Non-refundable" },
                    { on: sel.payLater, yes: "Pay at property", no: "Pay online" },
                  ].map((p) => (
                    <li key={p.yes} className={`flex items-center gap-1 ${p.on ? "text-good" : "text-muted"}`}>
                      {p.on ? <Check className="size-4" /> : <X className="size-4" />} {p.on ? p.yes : p.no}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className={`mt-4 flex gap-3 rounded-2xl p-4 text-sm ${sel.freeCancellation ? "bg-good/10" : "bg-cream"}`}>
              <RotateCcw className={`size-5 shrink-0 ${sel.freeCancellation ? "text-good" : "text-muted"}`} />
              {sel.freeCancellation ? (
                <p>
                  <b>Free cancellation until {freeUntil}.</b> After that, the first night is charged.
                </p>
              ) : (
                <p>
                  <b>Non-refundable.</b> You won&apos;t get money back if you cancel or change this booking.
                </p>
              )}
            </div>
          </Card>

          {/* Guest */}
          <Card n={1} title="Who's checking in?" subtitle="Use the name on the guest's ID.">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium">
                First name
                <input required value={guest.first} onChange={(e) => setGuest({ ...guest, first: e.target.value })} className={`${input} mt-1.5`} autoComplete="given-name" />
              </label>
              <label className="text-sm font-medium">
                Last name
                <input required value={guest.last} onChange={(e) => setGuest({ ...guest, last: e.target.value })} className={`${input} mt-1.5`} autoComplete="family-name" />
              </label>
              <label className="text-sm font-medium">
                Email
                <input
                  required
                  type="email"
                  value={guest.email}
                  onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                  className={`${input} mt-1.5`}
                  autoComplete="email"
                  placeholder="We'll send the confirmation here"
                />
              </label>
              <label className="text-sm font-medium">
                Phone <span className="font-normal text-muted">(optional)</span>
                <input type="tel" className={`${input} mt-1.5`} autoComplete="tel" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Country / region
                <select className={`${input} mt-1.5`} defaultValue="">
                  <option value="" disabled>
                    Select
                  </option>
                  {COUNTRIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
          </Card>

          {/* Extras */}
          <Card n={2} title="Make it yours" subtitle="Optional extras, added to your total.">
            <div className="grid gap-3 sm:grid-cols-2">
              {EXTRAS.map(({ key, icon: Icon, title, desc, price }) => {
                const on = extras.includes(key);
                return (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={on}
                    onClick={() => toggle(extras, setExtras, key)}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${on ? "border-brand bg-lavender/50" : "border-ink/10 hover:border-ink/30"}`}
                  >
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${on ? "bg-brand text-white" : "bg-cream text-brand"}`}>
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm">
                      <b className="block">{title}</b>
                      <span className="text-muted">{desc}</span>
                    </span>
                    <span className="text-right text-sm">
                      <b>+{money(price)}</b>
                      <span className={`mt-1 block text-[11px] font-semibold ${on ? "text-brand" : "text-muted"}`}>{on ? "Added ✓" : "Add"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Requests */}
          <Card n={3} title="Special requests" subtitle="Not guaranteed, but the hotel will do its best.">
            <div className="flex flex-wrap gap-2">
              {REQUESTS.map((r) => {
                const on = requests.includes(r);
                return (
                  <button
                    type="button"
                    key={r}
                    aria-pressed={on}
                    onClick={() => toggle(requests, setRequests, r)}
                    className={`rounded-full px-4 py-2 text-sm transition ${on ? "bg-ink text-white" : "bg-cream hover:bg-lavender"}`}
                  >
                    {on && "✓ "}
                    {r}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-[220px_1fr]">
              <label className="text-sm font-medium">
                Estimated arrival
                <select className={`${input} mt-1.5`}>
                  {ARRIVALS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium">
                Anything else?
                <textarea rows={3} className={`${input} mt-1.5 resize-none`} placeholder="e.g. we're arriving with a baby stroller" />
              </label>
            </div>
          </Card>

          {/* Payment */}
          <Card n={4} title="How would you like to pay?">
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
              {[
                { k: "now" as const, icon: CreditCard, t: "Pay now", s: "Secure the room and relax.", ok: true },
                { k: "later" as const, icon: HotelIcon, t: "Pay at the property", s: sel.payLater ? "Nothing to pay today." : "Not available for this rate.", ok: sel.payLater },
              ].map(({ k, icon: Icon, t, s, ok }) => {
                const on = pay === k;
                return (
                  <button
                    type="button"
                    key={k}
                    role="radio"
                    aria-checked={on}
                    disabled={!ok}
                    onClick={() => setPay(k)}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
                      on ? "border-brand bg-lavender/50" : "border-ink/10 hover:border-ink/30"
                    }`}
                  >
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-brand" : "border-ink/25"}`}>
                      {on && <span className="size-2.5 rounded-full bg-brand" />}
                    </span>
                    <Icon className="size-5 text-brand" />
                    <span className="text-sm">
                      <b className="block">{t}</b>
                      <span className="text-muted">{s}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-4 flex items-center gap-2 rounded-2xl bg-cream p-4 text-sm text-muted">
              <Lock className="size-4 shrink-0 text-brand" />
              This is a demo — card details aren&apos;t collected and you won&apos;t be charged.
            </p>
          </Card>
        </form>

        {/* Summary sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_60px_rgba(24,12,6,0.12)] ring-1 ring-ink/5">
            <div className="relative h-36">
              <Image src={hotel.image} alt={hotel.name} fill sizes="400px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-night/85 to-transparent" />
              <div className="absolute inset-x-5 bottom-4 text-white">
                <p className="flex items-center gap-1 text-xs">
                  {Array.from({ length: hotel.stars }).map((_, i) => (
                    <Star key={i} className="size-3 fill-current" />
                  ))}
                  <span className="ml-1 text-white/80">{hotel.area}</span>
                </p>
                <p className="text-lg font-semibold">{hotel.name}</p>
              </div>
              <span className="absolute right-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">
                <b className="text-good">{hotel.rating.toFixed(1)}</b> {ratingLabel(hotel.rating)}
              </span>
            </div>

            <div className="p-5">
              <div className="flex items-center gap-2 rounded-2xl bg-cream p-3 text-sm">
                <CalendarCheck className="size-5 shrink-0 text-brand" />
                <span>
                  <b>
                    {formatDay(query.checkIn, { month: "short", day: "numeric" })} – {formatDay(query.checkOut, { month: "short", day: "numeric" })}
                  </b>
                  <span className="text-muted">
                    {" "}
                    · {nights} night{nights > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""}
                  </span>
                </span>
              </div>

              <p className="mb-3 mt-5 text-xs font-semibold uppercase tracking-widest text-muted">Price details</p>
              {breakdown}

              {/* Promo */}
              <div className="mt-5">
                {promo === "ok" ? (
                  <p className="flex items-center justify-between rounded-xl bg-good/10 px-4 py-2.5 text-sm text-good">
                    <span className="flex items-center gap-1.5">
                      <Check className="size-4" /> {PROMO} applied
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPromo(null);
                        setPromoInput("");
                      }}
                      className="text-xs font-semibold underline"
                    >
                      Remove
                    </button>
                  </p>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromo(null);
                        }}
                        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromo())}
                        placeholder="Promo code"
                        aria-label="Promo code"
                        className={`${input} py-2.5`}
                      />
                      <button type="button" onClick={applyPromo} className="shrink-0 rounded-xl bg-cream px-4 text-sm font-semibold hover:bg-lavender">
                        Apply
                      </button>
                    </div>
                    <p className={`mt-1.5 text-xs ${promo === "bad" ? "text-red-600" : "text-muted"}`}>
                      {promo === "bad" ? "That code isn't valid." : `Try ${PROMO} for 10% off the room.`}
                    </p>
                  </>
                )}
              </div>

              <button
                type="submit"
                form="booking-form"
                className="mt-5 hidden w-full rounded-2xl bg-brand py-4 font-semibold text-white transition hover:bg-brand-dark lg:block"
              >
                {isNook ? "Confirm booking" : `Confirm with ${sel.provider}`} · {money(total)}
              </button>

              <ul className="mt-5 space-y-2 text-xs text-muted">
                <li className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-good" /> Secure booking, data encrypted
                </li>
                <li className="flex items-center gap-2">
                  <Tag className="size-4 text-good" /> Lowest price we found across {isNook ? "5" : "all"} sites
                </li>
                <li className="flex items-center gap-2">
                  <Mail className="size-4 text-good" /> Instant confirmation by email
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile confirm bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-4 border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <p className="text-sm">
          <b className="block text-lg leading-tight">{money(total)}</b>
          <span className="text-xs text-muted">total incl. taxes</span>
        </p>
        <button type="submit" form="booking-form" className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white">
          Confirm booking
        </button>
      </div>
    </>
  );
}
