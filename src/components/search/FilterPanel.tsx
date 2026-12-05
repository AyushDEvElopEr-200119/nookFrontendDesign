"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Coffee, CreditCard, PawPrint, RotateCcw, Star, Umbrella, Waves } from "lucide-react";
import { AMENITIES, type Hotel } from "@/lib/hotels";
import type { Filters } from "./filters";

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-ink/10 py-5 last:border-0">
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between text-left" aria-expanded={open}>
        <span className="font-semibold">{title}</span>
        <ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-4">{children}</div>}
    </div>
  );
}

function Switch({ on, onClick, icon, label }: { on: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} className="flex w-full items-center gap-3 py-1.5 text-left text-sm">
      <span className={`grid size-8 place-items-center rounded-xl transition ${on ? "bg-brand text-white" : "bg-cream text-ink/70"}`}>{icon}</span>
      <span className="flex-1">{label}</span>
      <span className={`relative h-5 w-9 rounded-full transition ${on ? "bg-brand" : "bg-ink/15"}`}>
        <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition ${on ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

const toggleIn = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

export default function FilterPanel({
  filters: f,
  onChange,
  hotels,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
  hotels: Hotel[];
}) {
  const [allAmenities, setAllAmenities] = useState(false);
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });

  const prices = hotels.map((h) => h.price);
  const lo = prices.length ? Math.min(...prices) : 0;
  const hi = prices.length ? Math.max(...prices) : 500;
  const bins = useMemo(() => {
    const b = new Array(16).fill(0);
    hotels.forEach((h) => b[Math.min(15, Math.floor(((h.price - lo) / Math.max(1, hi - lo)) * 16))]++);
    const max = Math.max(1, ...b);
    return b.map((v) => v / max);
  }, [hotels, lo, hi]);
  const minP = f.minPrice ?? lo;
  const maxP = f.maxPrice ?? hi;

  const amenities = allAmenities ? AMENITIES : AMENITIES.slice(0, 6);

  return (
    <div>
      <Section title="Popular">
        <div className="space-y-1">
          <Switch on={f.freeCancellation} onClick={() => set({ freeCancellation: !f.freeCancellation })} icon={<RotateCcw className="size-4" />} label="Free cancellation" />
          <Switch on={f.breakfast} onClick={() => set({ breakfast: !f.breakfast })} icon={<Coffee className="size-4" />} label="Breakfast included" />
          <Switch on={f.payLater} onClick={() => set({ payLater: !f.payLater })} icon={<CreditCard className="size-4" />} label="Pay later" />
          <Switch on={f.amenities.includes("Pool")} onClick={() => set({ amenities: toggleIn(f.amenities, "Pool") })} icon={<Waves className="size-4" />} label="Pool" />
          <Switch on={f.amenities.includes("Pet friendly")} onClick={() => set({ amenities: toggleIn(f.amenities, "Pet friendly") })} icon={<PawPrint className="size-4" />} label="Pet friendly" />
          <Switch on={f.beach} onClick={() => set({ beach: !f.beach })} icon={<Umbrella className="size-4" />} label="Beach / Coast" />
        </div>
      </Section>

      <Section title="Nightly price">
        <div className="flex h-14 items-end gap-1">
          {bins.map((v, i) => {
            const p = lo + ((hi - lo) * (i + 0.5)) / 16;
            return (
              <div
                key={i}
                className={`flex-1 rounded-full ${p >= minP && p <= maxP ? "bg-brand" : "bg-ink/10"}`}
                style={{ height: `${Math.max(10, v * 100)}%` }}
              />
            );
          })}
        </div>
        <div className="relative mt-1 h-5">
          <input
            type="range"
            min={lo}
            max={hi}
            value={minP}
            aria-label="Minimum price"
            onChange={(e) => set({ minPrice: Math.min(Number(e.target.value), maxP) })}
            className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent accent-brand [&::-webkit-slider-thumb]:pointer-events-auto"
          />
          <input
            type="range"
            min={lo}
            max={hi}
            value={maxP}
            aria-label="Maximum price"
            onChange={(e) => set({ maxPrice: Math.max(Number(e.target.value), minP) })}
            className="pointer-events-none absolute inset-0 w-full appearance-none bg-transparent accent-brand [&::-webkit-slider-thumb]:pointer-events-auto"
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-sm font-semibold">
          <span className="rounded-lg bg-cream px-2.5 py-1">${minP}</span>
          <span className="text-muted">—</span>
          <span className="rounded-lg bg-cream px-2.5 py-1">${maxP}</span>
        </div>
      </Section>

      <Section title="Guest rating">
        <div className="grid grid-cols-5 overflow-hidden rounded-xl border border-ink/15 text-sm">
          {[null, 7, 8, 8.5, 9].map((v) => (
            <button
              key={String(v)}
              onClick={() => set({ minRating: v })}
              className={`py-2 transition ${f.minRating === v ? "bg-ink font-semibold text-white" : "hover:bg-cream"}`}
            >
              {v === null ? "Any" : `${v}+`}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Star class">
        <div className="grid grid-cols-4 gap-2">
          {[2, 3, 4, 5].map((s) => {
            const on = f.stars.includes(s);
            return (
              <button
                key={s}
                onClick={() => set({ stars: toggleIn(f.stars, s) })}
                aria-pressed={on}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-sm font-semibold transition ${
                  on ? "border-brand bg-lavender text-brand" : "border-ink/15 hover:border-ink/40"
                }`}
              >
                {s}
                <span className="flex">
                  {Array.from({ length: s }).map((_, i) => (
                    <Star key={i} className="size-2.5 fill-current" />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Amenities" defaultOpen={false}>
        <div className="flex flex-wrap gap-2">
          {amenities.map((a) => {
            const on = f.amenities.includes(a);
            return (
              <button
                key={a}
                onClick={() => set({ amenities: toggleIn(f.amenities, a) })}
                aria-pressed={on}
                className={`flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs transition ${
                  on ? "border-brand bg-brand text-white" : "border-ink/15 hover:border-ink/40"
                }`}
              >
                {on && <Check className="size-3" strokeWidth={3} />} {a}
              </button>
            );
          })}
        </div>
        <button onClick={() => setAllAmenities((v) => !v)} className="mt-3 text-sm font-semibold text-brand">
          {allAmenities ? "Show less" : `Show all ${AMENITIES.length}`}
        </button>
      </Section>
    </div>
  );
}
