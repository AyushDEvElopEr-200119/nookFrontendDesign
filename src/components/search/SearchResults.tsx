"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Info, LayoutGrid, List as ListIcon, Lock, Map as MapIcon, SearchX, SlidersHorizontal, X } from "lucide-react";
import LazyMap from "@/components/map/LazyMap";
import type { Hotel } from "@/lib/hotels";
import { account, useAccount } from "@/lib/account";
import { money, nightsBetween, toQueryString, type SearchQuery } from "@/lib/query";
import FilterPanel from "./FilterPanel";
import HotelCard, { ListCard, MiniCard } from "./HotelCard";
import { activeCount, applyFilters, emptyFilters, filterTokens, SORTS, sortHotels, type Filters, type SortKey } from "./filters";

const PAGE = 9;
const MAIN_SORTS: SortKey[] = ["best", "price", "rating", "distance"];

export default function SearchResults({ hotels, query }: { hotels: Hotel[]; query: SearchQuery }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<SortKey>("best");
  const [showTotal, setShowTotal] = useState(false);
  const [view, setView] = useState<"grid" | "list" | "map">("list");
  const [visible, setVisible] = useState(PAGE);
  const [activeId, setActiveId] = useState<string | null>(null);
  const { saved: savedStays } = useAccount();
  const saved = new Set(savedStays.map((s) => s.id));
  const [drawer, setDrawer] = useState(false);

  const nights = nightsBetween(query.checkIn, query.checkOut);
  const mult = query.rooms * (showTotal ? nights : 1);
  const priceSuffix = showTotal ? `total · ${nights} night${nights > 1 ? "s" : ""}` : query.rooms > 1 ? `/ night · ${query.rooms} rooms` : "/ night";
  const results = useMemo(() => sortHotels(applyFilters(hotels, filters), sort), [hotels, filters, sort]);
  const tokens = filterTokens(filters);
  const count = activeCount(filters);
  const hrefFor = (h: Hotel) => `/hotel/${h.id}?${toQueryString(query)}`;

  const update = (f: Filters) => {
    setFilters(f);
    setVisible(PAGE);
  };

  const toggleSave = (h: Hotel) =>
    account.toggleSave({ id: h.id, savedPrice: h.price, checkIn: query.checkIn, checkOut: query.checkOut, adults: query.adults, rooms: query.rooms });

  const pins = useMemo(
    () => results.map((h) => ({ id: h.id, lat: h.lat, lng: h.lng, label: money(h.price * mult) })),
    [results, mult],
  );

  const selectPin = useCallback((id: string) => {
    setActiveId(id);
    document.getElementById(`mini-${id}`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:grid lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-8 lg:px-8">
      {/* Sidebar */}
      <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
        <div className="max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl border border-ink/10 bg-white px-5 py-2">
          <div className="flex items-center justify-between pt-4">
            <p className="text-lg font-semibold">Filters</p>
            {count > 0 && (
              <button onClick={() => update(emptyFilters)} className="text-sm font-semibold text-brand">
                Reset ({count})
              </button>
            )}
          </div>
          <FilterPanel filters={filters} onChange={update} hotels={hotels} />
        </div>
      </aside>

      <section className="min-w-0">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-cream p-1">
            {MAIN_SORTS.map((k) => (
              <button
                key={k}
                onClick={() => setSort(k)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${sort === k ? "bg-white font-semibold shadow" : "text-ink/70 hover:text-ink"}`}
              >
                {SORTS.find((s) => s.key === k)!.label}
              </button>
            ))}
            <select
              aria-label="Sort by star class"
              value={sort.startsWith("stars") ? sort : ""}
              onChange={(e) => e.target.value && setSort(e.target.value as SortKey)}
              className={`shrink-0 rounded-full bg-transparent px-3 text-sm outline-none ${sort.startsWith("stars") ? "bg-white font-semibold shadow" : "text-ink/70"}`}
            >
              <option value="">Stars</option>
              <option value="starsAsc">Stars ↑</option>
              <option value="starsDesc">Stars ↓</option>
            </select>
          </div>

          <span className="group relative hidden items-center text-muted sm:flex">
            <Info className="size-4" />
            <span className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-64 rounded-xl bg-ink p-3 text-xs text-white opacity-0 shadow-lg transition group-hover:opacity-100">
              &quot;Best match&quot; weighs guest ratings, review volume and price. Partners never pay to rank higher.
            </span>
          </span>

          <div className="ml-auto flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <span className="hidden sm:inline">Total price</span>
              <input type="checkbox" className="peer sr-only" checked={showTotal} onChange={(e) => setShowTotal(e.target.checked)} />
              <span className="relative h-6 w-11 rounded-full bg-ink/20 transition peer-checked:bg-brand after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
            </label>
            <div className="flex rounded-full bg-cream p-1">
              {(
                [
                  ["grid", LayoutGrid, "Grid"],
                  ["list", ListIcon, "List"],
                  ["map", MapIcon, "Map"],
                ] as const
              ).map(([v, Icon, label]) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${view === v ? "bg-ink text-white" : "text-ink/70"}`}
                >
                  <Icon className="size-4" /> <span className="hidden sm:inline">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setDrawer(true)}
            className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white lg:hidden"
          >
            <SlidersHorizontal className="size-4" /> Filters {count > 0 && `(${count})`}
          </button>
          <p className="text-sm text-muted">
            <b className="text-ink">{results.length}</b> of {hotels.length} properties
          </p>
          {tokens.map((t) => (
            <button
              key={t.label}
              onClick={() => update(t.remove(filters))}
              className="flex items-center gap-1 rounded-full bg-lavender px-3 py-1 text-xs font-semibold text-brand hover:bg-brand hover:text-white"
            >
              {t.label} <X className="size-3" />
            </button>
          ))}
          {tokens.length > 1 && (
            <button onClick={() => update(emptyFilters)} className="text-xs font-semibold underline">
              Clear all
            </button>
          )}
        </div>

        {results.length === 0 && (
          <div className="mt-8 flex flex-col items-center rounded-3xl bg-cream p-12 text-center">
            <SearchX className="size-10 text-muted" />
            <p className="mt-3 text-lg font-semibold">No stays match these filters</p>
            <p className="text-sm text-muted">Try removing a filter or widening your price range.</p>
            <button onClick={() => update(emptyFilters)} className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">
              Clear all filters
            </button>
          </div>
        )}

        {(view === "grid" || view === "list") && results.length > 0 && (
          <>
            <div className={view === "grid" ? "mt-5 grid items-start gap-5 sm:grid-cols-2 2xl:grid-cols-3" : "mt-5 flex flex-col gap-5"}>
              {results.slice(0, visible).map((h, i) => {
                const Card = view === "grid" ? HotelCard : ListCard;
                return (
                <FragmentWithBanner key={h.id} showBanner={i === 3}>
                  <Card
                    hotel={h}
                    href={hrefFor(h)}
                    mult={mult}
                    priceSuffix={priceSuffix}
                    saved={saved.has(h.id)}
                    active={activeId === h.id}
                    onSave={() => toggleSave(h)}
                    onHover={setActiveId}
                  />
                </FragmentWithBanner>
                );
              })}
            </div>
            {visible < results.length && (
              <div className="mt-8 flex flex-col items-center gap-3">
                <div className="h-1 w-48 overflow-hidden rounded-full bg-ink/10">
                  <div className="h-full bg-brand" style={{ width: `${(visible / results.length) * 100}%` }} />
                </div>
                <p className="text-xs text-muted">
                  Showing {visible} of {results.length}
                </p>
                <button onClick={() => setVisible((v) => v + PAGE)} className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand">
                  Show more stays
                </button>
              </div>
            )}
          </>
        )}

        {view === "map" && results.length > 0 && (
          <div className="relative z-0 mt-5 h-[calc(100vh-15rem)] min-h-[480px] overflow-hidden rounded-3xl">
            <LazyMap pins={pins} activeId={activeId} onSelect={selectPin} onHover={setActiveId} />
            <div
              className="no-scrollbar absolute inset-x-0 bottom-0 z-[500] flex snap-x gap-3 overflow-x-auto p-4"
            >
              {results.map((h) => (
                <div key={h.id} onMouseEnter={() => setActiveId(h.id)}>
                  <MiniCard hotel={h} href={hrefFor(h)} mult={mult} priceSuffix={priceSuffix} active={activeId === h.id} />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Mobile filter drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[1000] flex flex-col bg-white lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="flex items-center justify-between border-b border-ink/10 p-4">
            <p className="text-lg font-semibold">Filters</p>
            <button onClick={() => setDrawer(false)} aria-label="Close filters" className="grid size-9 place-items-center rounded-full bg-cream">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5">
            <FilterPanel filters={filters} onChange={update} hotels={hotels} />
          </div>
          <div className="flex items-center justify-between border-t border-ink/10 p-4">
            <button onClick={() => update(emptyFilters)} className="text-sm font-semibold underline">
              Clear all
            </button>
            <button onClick={() => setDrawer(false)} className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white">
              Show {results.length} stays
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FragmentWithBanner({ children, showBanner }: { children: React.ReactNode; showBanner: boolean }) {
  return (
    <>
      {children}
      {showBanner && (
        <div className="relative flex flex-col justify-center overflow-hidden rounded-[1.75rem] bg-night p-7 text-white sm:col-span-2 2xl:col-span-3 md:flex-row md:items-center md:justify-between">
          <div className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-brand/50 blur-3xl" />
          <div className="relative flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-2xl bg-brand">
              <Lock className="size-5" />
            </span>
            <div>
              <p className="text-lg font-semibold">Members see lower prices</p>
              <p className="text-sm text-white/70">Sign in to unlock member-only rates on these stays.</p>
            </div>
          </div>
          <Link href="/signin" className="relative mt-4 self-start rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-night md:mt-0 md:self-auto">Sign in for free</Link>
        </div>
      )}
    </>
  );
}
