"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Minus, Moon, Plus, Search, Users } from "lucide-react";
import RangeCalendar, { keyOf, nightsBetweenKeys, parseKey, shiftKey, type Phase } from "./ui/RangeCalendar";
import { CITIES } from "@/lib/hotels";
import { toQueryString, type SearchQuery } from "@/lib/query";

function Counter({
  label,
  hint,
  value,
  min,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="font-semibold">{label}</p>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="grid size-8 place-items-center rounded-full border border-ink/20 hover:border-brand disabled:opacity-30"
        >
          <Minus className="size-4" />
        </button>
        <span className="w-5 text-center font-semibold">{value}</span>
        <button
          type="button"
          aria-label={`More ${label.toLowerCase()}`}
          onClick={() => onChange(value + 1)}
          className="grid size-8 place-items-center rounded-full border border-ink/20 hover:border-brand"
        >
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

export default function SearchBar({ compact = false, initial }: { compact?: boolean; initial?: Partial<SearchQuery> }) {
  const router = useRouter();
  const [today] = useState(() => new Date());
  const [destination, setDestination] = useState(initial?.city ?? "");
  const todayKey = keyOf(today);
  const [checkIn, setCheckIn] = useState(initial?.checkIn ?? shiftKey(todayKey, 7));
  const [checkOut, setCheckOut] = useState(initial?.checkOut ?? shiftKey(todayKey, 10));
  const [datesOpen, setDatesOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("start");
  const [draft, setDraft] = useState<{ start: string; end: string | null }>({ start: checkIn, end: checkOut });
  const datesRef = useRef<HTMLDivElement>(null);
  const [adults, setAdults] = useState(initial?.adults ?? 2);
  const [children, setChildren] = useState(initial?.children ?? 0);
  const [rooms, setRooms] = useState(initial?.rooms ?? 1);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const guestsRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (guestsRef.current && !guestsRef.current.contains(e.target as Node)) setGuestsOpen(false);
      if (destRef.current && !destRef.current.contains(e.target as Node)) setSuggestOpen(false);
      if (datesRef.current && !datesRef.current.contains(e.target as Node)) setDatesOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDatesOpen(false);
      setGuestsOpen(false);
      setSuggestOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  const guests = adults + children;
  const guestLabel = `${guests} guest${guests > 1 ? "s" : ""}${rooms > 1 ? `, ${rooms} rooms` : ""}`;
  const suggestions = CITIES.filter((c) => c.name.toLowerCase().includes(destination.trim().toLowerCase()));

  const openDates = (p: Phase) => {
    setDraft({ start: checkIn, end: checkOut });
    setPhase(p);
    setDatesOpen(true);
    setGuestsOpen(false);
    setSuggestOpen(false);
  };
  const commit = (start: string, end: string) => {
    setCheckIn(start);
    setCheckOut(end);
    setDraft({ start, end });
  };
  /** First click picks check-in, second click (after it) picks check-out and closes. */
  const pickDay = (k: string) => {
    if (phase === "end" && k > draft.start) {
      commit(draft.start, k);
      setPhase("start");
      setTimeout(() => setDatesOpen(false), 280);
      return;
    }
    setDraft({ start: k, end: null });
    setPhase("end");
  };
  const nextDow = (dow: number, from: string) => {
    const d = parseKey(from);
    const diff = (dow - d.getDay() + 7) % 7;
    return shiftKey(from, diff);
  };
  const quick = [
    { label: "This weekend", range: () => { const f = nextDow(5, todayKey); return [f, shiftKey(f, 2)] as const; } },
    { label: "Next weekend", range: () => { const f = shiftKey(nextDow(5, todayKey), 7); return [f, shiftKey(f, 2)] as const; } },
    { label: "3 nights", range: () => [draft.start, shiftKey(draft.start, 3)] as const },
    { label: "1 week", range: () => [draft.start, shiftKey(draft.start, 7)] as const },
  ];
  const fmt = (k: string) => parseKey(k).toLocaleDateString("en-US", compact ? { month: "short", day: "numeric" } : { weekday: "short", month: "short", day: "numeric" });
  const draftNights = draft.end ? nightsBetweenKeys(draft.start, draft.end) : 0;

  const cell = compact ? "px-3 py-1.5" : "px-4 py-3";
  const text = compact ? "text-xs" : "text-[15px]";
  const icon = compact ? "size-4" : "size-[18px]";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSuggestOpen(false);
        router.push(`/search?${toQueryString({ city: destination.trim(), checkIn, checkOut, adults, children, rooms })}`);
      }}
      className={`relative grid items-center bg-white ${
        compact
          ? "grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto] rounded-full border border-ink/10 p-1"
          : "gap-1 rounded-3xl p-1.5 shadow-[0_4px_24px_rgba(24,12,6,0.12)] md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.35fr)_minmax(0,1.35fr)_minmax(0,1fr)_auto] md:gap-0 md:rounded-full"
      }`}
    >
      <div ref={destRef} className="relative">
        <label className={`flex items-center gap-2 rounded-full ${cell}`}>
          <MapPin className={`${icon} shrink-0 text-muted`} />
          <input
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              setSuggestOpen(true);
            }}
            onFocus={() => setSuggestOpen(true)}
            placeholder="Where are you going?"
            autoComplete="off"
            className={`w-full min-w-0 bg-transparent ${text} outline-none placeholder:text-muted`}
          />
        </label>
        {suggestOpen && suggestions.length > 0 && (
          <ul className="absolute left-0 top-full z-30 mt-3 w-72 overflow-hidden rounded-2xl bg-white py-2 text-ink shadow-xl ring-1 ring-black/5">
            {suggestions.map((c) => (
              <li key={c.name}>
                <button
                  type="button"
                  onClick={() => {
                    setDestination(c.name);
                    setSuggestOpen(false);
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-cream"
                >
                  <span className="grid size-8 place-items-center rounded-lg bg-lavender text-brand">
                    <MapPin className="size-4" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold">{c.name}</span>
                    <span className="text-xs text-muted">{c.country}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={datesRef} className="contents">
        {(["start", "end"] as const).map((p) => {
          const on = datesOpen && phase === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => (on ? setDatesOpen(false) : openDates(p))}
              aria-label={`${p === "start" ? "Check-in" : "Check-out"}: ${fmt(p === "start" ? checkIn : checkOut)}`}
              aria-expanded={on}
              className={`flex min-w-0 items-center gap-2 rounded-full text-left transition md:border-l md:border-ink/10 ${cell} ${text} ${on ? "bg-lavender/70" : "hover:bg-cream"}`}
            >
              <CalendarDays className={`${icon} shrink-0 ${on ? "text-brand" : "text-muted"}`} />
              <span className="truncate">{fmt(p === "start" ? checkIn : checkOut)}</span>
            </button>
          );
        })}

        {datesOpen && (
          <div
            role="dialog"
            aria-label="Choose your dates"
            className="absolute inset-x-0 top-full z-50 mt-3 animate-fade-up rounded-3xl bg-white p-4 text-ink shadow-[0_24px_60px_rgba(24,12,6,0.22)] ring-1 ring-black/5 sm:p-6 md:left-1/2 md:right-auto md:w-[720px] md:-translate-x-1/2"
          >
            {/* Check-in / check-out summary */}
            <div className="mb-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl bg-cream p-1.5">
              {(["start", "end"] as const).map((p, i) => {
                const val = p === "start" ? draft.start : draft.end;
                const on = phase === p;
                return [
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPhase(p)}
                    className={`rounded-xl px-4 py-2 text-left transition ${on ? "bg-white shadow ring-1 ring-brand/30" : "hover:bg-white/60"}`}
                  >
                    <span className={`block text-[11px] font-semibold uppercase tracking-wide ${on ? "text-brand" : "text-muted"}`}>{p === "start" ? "Check-in" : "Check-out"}</span>
                    <span className="block text-sm font-semibold">{val ? parseKey(val).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "Add date"}</span>
                  </button>,
                  i === 0 && (
                    <span key="n" className="flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold">
                      <Moon className="size-3.5 text-brand" /> {draftNights || "–"}
                    </span>
                  ),
                ];
              })}
            </div>

            <RangeCalendar start={draft.start} end={draft.end} phase={phase} minKey={todayKey} onPick={pickDay} />

            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
              {quick.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => {
                    const [a, b] = q.range();
                    commit(a, b);
                    setPhase("start");
                  }}
                  className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-medium transition hover:border-brand hover:text-brand"
                >
                  {q.label}
                </button>
              ))}
              <span className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft({ start: todayKey, end: null });
                    setPhase("start");
                  }}
                  className="rounded-full px-3 py-2 text-sm font-semibold underline-offset-2 hover:underline"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commit(draft.start, draft.end ?? shiftKey(draft.start, 1));
                    setDatesOpen(false);
                  }}
                  className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white hover:bg-brand"
                >
                  Done
                </button>
              </span>
            </div>
          </div>
        )}
      </div>

      <div ref={guestsRef} className="relative md:border-l md:border-ink/10">
        <button
          type="button"
          onClick={() => setGuestsOpen((o) => !o)}
          className={`flex w-full items-center gap-2 rounded-full text-left ${cell} ${text}`}
        >
          <Users className={`${icon} shrink-0 text-muted`} />
          <span className="whitespace-nowrap">{guestLabel}</span>
        </button>
        {guestsOpen && (
          <div className="absolute right-0 top-full z-30 mt-3 w-72 divide-y divide-ink/10 rounded-2xl bg-white p-4 text-ink shadow-xl ring-1 ring-black/5">
            <Counter label="Adults" hint="Ages 18+" value={adults} min={1} onChange={setAdults} />
            <Counter label="Children" hint="Ages 0–17" value={children} min={0} onChange={setChildren} />
            <Counter label="Rooms" value={rooms} min={1} onChange={setRooms} />
          </div>
        )}
      </div>

      <button
        type="submit"
        className={`flex items-center justify-center gap-1.5 rounded-full bg-brand font-semibold text-white transition hover:bg-brand-dark ${
          compact ? "px-4 py-2 text-sm" : "px-6 py-3.5"
        }`}
      >
        <Search className={icon} strokeWidth={2.5} /> Search
      </button>
    </form>
  );
}
