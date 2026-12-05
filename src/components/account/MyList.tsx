"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  BellOff,
  CalendarDays,
  ExternalLink,
  Heart,
  HelpCircle,
  Info,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Search,
  Settings2,
  Smartphone,
  Star,
  Trash2,
  TrendingDown,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { account, priceHistory, useAccount, type SavedStay } from "@/lib/account";
import { getAllHotels, getHotel, ratingLabel, type Hotel } from "@/lib/hotels";
import { addDays, formatDay, iso, money, toQueryString } from "@/lib/query";

type Row = { stay: SavedStay; hotel: Hotel; history: number[]; now: number; change: number };
type Filter = "all" | "dropped" | "on" | "paused";
type Sort = "recent" | "drop" | "price";

/* ---------------- small pieces ---------------- */

function Sparkline({ points, down }: { points: number[]; down: boolean }) {
  const w = 132;
  const h = 40;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - 4 - ((p - min) / span) * (h - 8)] as const);
  const line = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const color = down ? "var(--color-good)" : "var(--color-muted)";
  const last = xy[xy.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-10 w-[132px]" aria-hidden>
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={color} opacity="0.08" />
      <polyline points={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill={color} stroke="white" strokeWidth="1.5" />
    </svg>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-brand" : "bg-ink/20"}`}
    >
      <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function Intro({ onClose }: { onClose: () => void }) {
  const pics = getAllHotels()
    .slice(0, 3)
    .map((h) => h.images[1] ?? h.images[0]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[1000] flex items-end justify-center bg-ink/50 sm:items-center sm:p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="About My list"
        onMouseDown={(e) => e.stopPropagation()}
        className="relative w-full max-w-md animate-fade-up rounded-t-[2rem] bg-white p-6 pt-10 text-center sm:rounded-[2rem]"
      >
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full hover:bg-cream">
          <X className="size-5" />
        </button>
        <div className="relative mx-auto h-44 w-72">
          {pics.map((src, i) => (
            <div
              key={src + i}
              className="absolute top-2 h-36 w-32 overflow-hidden rounded-2xl border-4 border-white shadow-xl"
              style={{ left: `${i * 70}px`, transform: `rotate(${(i - 1) * 8}deg)`, zIndex: i === 1 ? 2 : 1 }}
            >
              <Image src={src} alt="" fill sizes="128px" className="object-cover" />
            </div>
          ))}
          <span className="absolute -bottom-1 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl bg-white px-3 py-2 text-sm font-semibold text-good shadow-lg">
            <span className="grid size-6 place-items-center rounded-md bg-good/15">
              <TrendingDown className="size-4" />
            </span>
            Price dropped by 24%
          </span>
        </div>
        <h2 className="mt-8 text-2xl font-semibold">All your saved stays in one place</h2>
        <p className="mt-2 text-muted">
          Save a stay with the <Heart className="inline size-4 align-[-2px]" /> icon. We&apos;ll track the price, then tell you if it changes.
        </p>
        <button onClick={onClose} className="mt-6 w-full rounded-2xl bg-brand py-3.5 font-semibold text-white hover:bg-brand-dark">
          Got it
        </button>
      </div>
    </div>
  );
}

/* ---------------- main ---------------- */

export default function MyList() {
  const { user, saved, settings, introSeen, ready } = useAccount();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("recent");
  const [undo, setUndo] = useState<SavedStay | null>(null);

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 5000);
    return () => clearTimeout(t);
  }, [undo]);

  const rows: Row[] = useMemo(
    () =>
      saved.flatMap((stay) => {
        const hotel = getHotel(stay.id);
        if (!hotel) return [];
        const history = priceHistory(stay.id, stay.savedPrice);
        const now = history[history.length - 1];
        return [{ stay, hotel, history, now, change: Math.round(((now - stay.savedPrice) / stay.savedPrice) * 100) }];
      }),
    [saved],
  );

  const dropped = rows.filter((r) => r.change <= -settings.threshold);
  const tracking = rows.filter((r) => r.stay.alert);
  const savings = dropped.reduce((s, r) => s + (r.stay.savedPrice - r.now), 0);

  const shown = rows
    .filter((r) => (filter === "dropped" ? r.change <= -settings.threshold : filter === "on" ? r.stay.alert : filter === "paused" ? !r.stay.alert : true))
    .sort((a, b) => (sort === "drop" ? a.change - b.change : sort === "price" ? a.now - b.now : b.stay.savedAt - a.stay.savedAt));

  const remove = (r: Row) => {
    account.remove(r.stay.id);
    setUndo(r.stay);
  };

  const quickSave = (h: Hotel) => {
    const today = new Date();
    account.toggleSave({ id: h.id, savedPrice: h.price, checkIn: iso(addDays(today, 14)), checkOut: iso(addDays(today, 17)), adults: 2, rooms: 1 });
  };

  const nav = [
    { icon: Heart, label: "My list", href: "/user/alerts", active: true, badge: user ? rows.length : undefined },
    { icon: Settings2, label: "Alert settings", href: "#settings" },
    { icon: Info, label: "How Nook works", href: "/#how" },
    { icon: HelpCircle, label: "Get help", href: "/#support", external: true },
  ];

  return (
    <div className="bg-cream/60">
      <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:py-12">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-[0_2px_14px_rgba(24,12,6,0.06)]">
            <div className="flex items-center gap-3 bg-night p-5 text-white lg:flex-col lg:py-7 lg:text-center">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-xl font-bold ring-4 ring-white/10">
                {user ? user.name.charAt(0).toUpperCase() : <User className="size-6" />}
              </span>
              <span className="min-w-0">
                <b className="block truncate">{user ? user.name : "Guest"}</b>
                <span className="block truncate text-sm text-white/60">{user ? user.email : "Not signed in"}</span>
              </span>
            </div>
            <nav className="no-scrollbar flex overflow-x-auto p-2 lg:block">
              {nav.map(({ icon: Icon, label, href, active, badge, external }) => (
                <Link
                  key={label}
                  href={href}
                  className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${active ? "bg-lavender font-semibold text-brand" : "hover:bg-cream"}`}
                >
                  <Icon className="size-4" />
                  <span className="flex-1 whitespace-nowrap">{label}</span>
                  {badge !== undefined && <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">{badge}</span>}
                  {external && <ExternalLink className="hidden size-3.5 text-muted lg:block" />}
                </Link>
              ))}
              {user ? (
                <button onClick={account.signOut} className="flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm text-muted hover:bg-cream hover:text-ink lg:w-full">
                  <LogOut className="size-4" /> <span className="whitespace-nowrap">Sign out</span>
                </button>
              ) : (
                <Link href="/signin?next=/user/alerts" className="flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm hover:bg-cream">
                  <LogIn className="size-4" /> <span className="whitespace-nowrap">Sign in</span>
                </Link>
              )}
            </nav>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 space-y-6">
          <section className="rounded-[1.75rem] bg-white p-5 shadow-[0_2px_14px_rgba(24,12,6,0.06)] sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-3xl font-semibold">My list</h1>
                <p className="mt-1 text-sm text-muted">Saved stays with live price tracking. We&apos;ll tell you when prices change.</p>
              </div>
              {user && rows.length > 0 && (
                <Link href="/search" className="flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-brand">
                  <Search className="size-4" /> Find more stays
                </Link>
              )}
            </div>

            {!ready ? (
              <div className="mt-6 h-48 animate-pulse rounded-3xl bg-cream" />
            ) : !user ? (
              /* Signed out */
              <div className="flex flex-col items-center px-4 py-14 text-center">
                <span className="grid size-16 place-items-center rounded-full bg-lavender text-brand">
                  <Heart className="size-8 fill-current" />
                </span>
                <h2 className="mt-4 text-xl font-semibold">Your list is empty</h2>
                <p className="mt-1 max-w-sm text-sm text-muted">Sign in to see your saved stays, add stays to your list, and track prices while you browse.</p>
                {saved.length > 0 && (
                  <p className="mt-3 rounded-full bg-cream px-4 py-1.5 text-xs font-semibold">
                    {saved.length} stay{saved.length > 1 ? "s" : ""} saved on this device
                  </p>
                )}
                <Link href="/signin?next=/user/alerts" className="mt-6 rounded-full bg-brand px-8 py-3 font-semibold text-white hover:bg-brand-dark">
                  Sign in
                </Link>
                <Link href="/signup?next=/user/alerts" className="mt-3 text-sm font-semibold text-brand hover:underline">
                  Create a free account
                </Link>
              </div>
            ) : rows.length === 0 ? (
              /* Signed in, empty */
              <div className="py-10">
                <div className="flex flex-col items-center text-center">
                  <span className="grid size-16 place-items-center rounded-full bg-lavender text-brand">
                    <Heart className="size-8" />
                  </span>
                  <h2 className="mt-4 text-xl font-semibold">Your list is empty</h2>
                  <p className="mt-1 max-w-sm text-sm text-muted">Tap the heart on any stay to save it here. We&apos;ll watch the price for you.</p>
                </div>
                <p className="mb-3 mt-10 text-xs font-semibold uppercase tracking-widest text-muted">Popular right now</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  {[...getAllHotels()]
                    .sort((a, b) => b.popularity - a.popularity)
                    .slice(0, 3)
                    .map((h) => (
                      <div key={h.id} className="overflow-hidden rounded-2xl ring-1 ring-ink/10">
                        <div className="relative aspect-[4/3]">
                          <Image src={h.images[0]} alt={h.name} fill sizes="(min-width: 640px) 280px, 100vw" className="object-cover" />
                          <button
                            onClick={() => quickSave(h)}
                            aria-label={`Save ${h.name}`}
                            className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white shadow transition hover:scale-110"
                          >
                            <Heart className="size-4" />
                          </button>
                        </div>
                        <div className="p-3 text-sm">
                          <b className="block truncate">{h.name}</b>
                          <span className="text-muted">
                            {h.city} · from <b className="text-ink">{money(h.price)}</b>
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              /* Signed in, with stays */
              <>
                <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                  {[
                    { v: rows.length, l: "Saved stays", c: "bg-cream" },
                    { v: tracking.length, l: "Price alerts on", c: "bg-cream" },
                    { v: dropped.length, l: "Prices dropped", c: "bg-good/10 text-good" },
                    { v: money(savings), l: "Potential savings / night", c: "bg-lavender text-brand" },
                  ].map((s) => (
                    <div key={s.l} className={`rounded-2xl p-4 ${s.c}`}>
                      <p className="text-2xl font-bold">{s.v}</p>
                      <p className="text-xs text-muted">{s.l}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full bg-cream p-1">
                    {(
                      [
                        ["all", `All (${rows.length})`],
                        ["dropped", `Price dropped (${dropped.length})`],
                        ["on", "Tracking"],
                        ["paused", "Paused"],
                      ] as const
                    ).map(([k, l]) => (
                      <button
                        key={k}
                        onClick={() => setFilter(k)}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${filter === k ? "bg-white font-semibold shadow" : "text-ink/70 hover:text-ink"}`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as Sort)}
                    aria-label="Sort saved stays"
                    className="ml-auto rounded-full border border-ink/15 bg-white px-4 py-2 text-sm outline-none"
                  >
                    <option value="recent">Recently saved</option>
                    <option value="drop">Biggest price drop</option>
                    <option value="price">Lowest price</option>
                  </select>
                </div>

                <ul className="mt-5 space-y-4">
                  {shown.length === 0 && <li className="rounded-2xl bg-cream p-8 text-center text-sm text-muted">No stays match this filter.</li>}
                  {shown.map((r) => {
                    const { stay, hotel: h } = r;
                    const down = r.change <= -1;
                    const up = r.change >= 1;
                    const href = `/hotel/${h.id}?${toQueryString({ city: h.city, checkIn: stay.checkIn, checkOut: stay.checkOut, adults: stay.adults, rooms: stay.rooms })}`;
                    return (
                      <li key={stay.id} className="grid gap-4 rounded-[1.5rem] p-3 ring-1 ring-ink/10 transition hover:ring-ink/25 sm:grid-cols-[180px_minmax(0,1fr)]">
                        <Link href={href} className="relative block aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-auto sm:h-full sm:min-h-[150px]">
                          <Image src={h.images[0]} alt={h.name} fill sizes="(min-width: 640px) 180px, 100vw" className="object-cover transition duration-500 hover:scale-105" />
                          {down && (
                            <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-good px-2.5 py-1 text-xs font-bold text-white shadow">
                              <TrendingDown className="size-3.5" /> {Math.abs(r.change)}%
                            </span>
                          )}
                        </Link>

                        <div className="flex min-w-0 flex-col gap-3 sm:pr-2 md:flex-row md:items-center">
                          <div className="min-w-0 flex-1">
                            <p className="flex items-center gap-1 text-xs text-muted">
                              {Array.from({ length: h.stars }).map((_, i) => (
                                <Star key={i} className="size-3 fill-[#ffb400] text-[#ffb400]" />
                              ))}
                              <span className="ml-1">
                                <b className="text-good">{h.rating.toFixed(1)}</b> {ratingLabel(h.rating)}
                              </span>
                            </p>
                            <Link href={href} className="mt-1 block truncate text-lg font-semibold hover:text-brand">
                              {h.name}
                            </Link>
                            <p className="flex items-center gap-1 text-sm text-muted">
                              <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{h.area}, {h.city}</span>
                            </p>
                            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs">
                              <CalendarDays className="size-3.5 text-brand" />
                              {formatDay(stay.checkIn, { month: "short", day: "numeric" })} – {formatDay(stay.checkOut, { month: "short", day: "numeric" })} · {stay.adults} guests
                            </p>
                          </div>

                          <div className="flex items-center gap-4 md:flex-col md:items-end md:gap-1">
                            <Sparkline points={r.history} down={down} />
                            <div className="text-right">
                              <p className="text-xs text-muted">
                                Saved at <span className="line-through">{money(stay.savedPrice)}</span>
                              </p>
                              <p className="text-2xl font-bold leading-tight">
                                {money(r.now)}
                                <span className="text-xs font-normal text-muted"> /night</span>
                              </p>
                              <p className={`flex items-center justify-end gap-1 text-xs font-semibold ${down ? "text-good" : up ? "text-red-600" : "text-muted"}`}>
                                {down ? <TrendingDown className="size-3.5" /> : up ? <TrendingUp className="size-3.5" /> : null}
                                {down ? `Price dropped by ${Math.abs(r.change)}%` : up ? `Up ${r.change}%` : "No change"}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-3 sm:col-span-2">
                          <label className="flex items-center gap-2 text-sm">
                            <Toggle on={stay.alert} onChange={(v) => account.update(stay.id, { alert: v })} label={`Price alert for ${h.name}`} />
                            {stay.alert ? (
                              <span className="flex items-center gap-1">
                                <Bell className="size-3.5 text-brand" /> Alert on
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-muted">
                                <BellOff className="size-3.5" /> Paused
                              </span>
                            )}
                          </label>
                          <span className="hidden text-xs text-muted sm:inline">Saved {new Date(stay.savedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                          <button onClick={() => remove(r)} className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted hover:bg-cream hover:text-ink">
                            <Trash2 className="size-4" /> Remove
                          </button>
                          <Link href={href} className="flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                            View deal <ArrowRight className="size-4" />
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-xs text-muted">Price changes are simulated sample data for this demo.</p>
              </>
            )}
          </section>

          {/* Settings */}
          <section id="settings" className="scroll-mt-24 rounded-[1.75rem] bg-white p-5 shadow-[0_2px_14px_rgba(24,12,6,0.06)] sm:p-7">
            <h2 className="text-xl font-semibold">Alert settings</h2>
            <p className="mt-1 text-sm text-muted">Choose how and when we tell you about price changes.</p>

            <div className="mt-5 divide-y divide-ink/10">
              {[
                { icon: Mail, t: "Email alerts", s: user ? `Sent to ${user.email}` : "Sign in to get emails", k: "email" as const },
                { icon: Smartphone, t: "App notifications", s: "Instant push alerts on your phone", k: "push" as const },
              ].map(({ icon: Icon, t, s, k }) => (
                <div key={k} className="flex items-center gap-4 py-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lavender text-brand">
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <b className="block">{t}</b>
                    <span className="text-muted">{s}</span>
                  </span>
                  <Toggle on={settings[k]} onChange={(v) => account.setSettings({ [k]: v })} label={t} />
                </div>
              ))}

              <div className="grid gap-5 py-5 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold">Tell me when the price drops by</p>
                  <div className="mt-2 flex gap-1 rounded-full bg-cream p-1">
                    {([5, 10, 20] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => account.setSettings({ threshold: t })}
                        aria-pressed={settings.threshold === t}
                        className={`flex-1 rounded-full py-2 text-sm transition ${settings.threshold === t ? "bg-white font-semibold shadow" : "text-ink/70"}`}
                      >
                        {t}%+
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold">How often</p>
                  <div className="mt-2 flex gap-1 rounded-full bg-cream p-1">
                    {(["instant", "daily", "weekly"] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => account.setSettings({ digest: d })}
                        aria-pressed={settings.digest === d}
                        className={`flex-1 rounded-full py-2 text-sm capitalize transition ${settings.digest === d ? "bg-white font-semibold shadow" : "text-ink/70"}`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {ready && !introSeen && <Intro onClose={account.dismissIntro} />}

      {undo && (
        <div className="fixed inset-x-0 bottom-6 z-[900] flex justify-center px-4">
          <div className="flex animate-fade-up items-center gap-4 rounded-full bg-ink py-2.5 pl-5 pr-2.5 text-sm text-white shadow-2xl">
            Removed from your list
            <button
              onClick={() => {
                account.restore(undo);
                setUndo(null);
              }}
              className="rounded-full bg-white/15 px-4 py-1.5 font-semibold hover:bg-white/25"
            >
              Undo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
