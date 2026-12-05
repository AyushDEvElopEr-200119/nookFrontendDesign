"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, BedDouble, Check, Lock } from "lucide-react";
import { featureImages } from "@/lib/data";

const DURATION = 6000;

const glass = "rounded-2xl bg-white/90 p-5 text-ink shadow-2xl backdrop-blur-md";

function ReserveUi() {
  return (
    <div className={`${glass} w-72`}>
      <div className="flex items-center gap-2 text-sm font-semibold">
        <span className="grid size-8 place-items-center rounded-full bg-lavender text-brand">
          <Lock className="size-4" />
        </span>
        Price locked for 48h
      </div>
      <div className="mt-4 flex items-end justify-between">
        <span className="text-xs text-muted">Reserve now, pay later</span>
        <span className="text-2xl font-semibold">$128</span>
      </div>
      <button className="mt-4 w-full rounded-full bg-brand py-2.5 text-sm font-semibold text-white">Reserve for free</button>
    </div>
  );
}

function CombineUi() {
  return (
    <div className={`${glass} w-80 space-y-2`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Your combination</p>
      {[
        ["Double room", "Mar 20 → Mar 22"],
        ["Queen room with balcony", "Mar 22 → Mar 24"],
      ].map(([room, dates]) => (
        <div key={room} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-lavender text-brand">
            <BedDouble className="size-5" />
          </span>
          <div className="text-sm leading-tight">
            <p className="font-medium">{room}</p>
            <p className="text-xs text-muted">{dates}</p>
          </div>
        </div>
      ))}
      <div className="flex items-center justify-between pt-1 text-sm">
        <span className="rounded-full bg-good/15 px-2 py-0.5 text-xs font-semibold text-good">Save 18%</span>
        <span className="font-semibold">$412 total</span>
      </div>
    </div>
  );
}

function PayUi() {
  return (
    <div className="w-72 space-y-2">
      <div className={`${glass} !p-4 text-sm`}>
        <p className="font-semibold">Pay now</p>
        <p className="mt-1 text-xs text-muted">Pay $230 today, then $0 at the property.</p>
      </div>
      <div className="relative rounded-2xl border-2 border-brand bg-lavender p-4 text-sm shadow-2xl">
        <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-brand text-white">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <p className="font-semibold">Pay later</p>
        <p className="mt-1 text-xs text-muted">$0 today. Pay $230 at the property.</p>
      </div>
    </div>
  );
}

function TrackUi() {
  return (
    <div className="flex w-72 items-start gap-3 rounded-2xl bg-ink/90 p-4 text-sm text-white shadow-2xl backdrop-blur">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-amber-400/20">
        <ArrowDown className="size-4 text-amber-400" />
      </span>
      <span>
        <span className="block font-semibold">Price drop!</span>
        <span className="text-white/75">The price has dropped $10/night since your last visit.</span>
      </span>
    </div>
  );
}

function CalendarUi() {
  const prices = [121, 102, 98, 121, 121, 121, 135, 121, 95, 121, 121, 121, 121, 160, 121, 99, 121, 121];
  return (
    <div className={`${glass} w-80`}>
      <p className="mb-3 text-center text-sm font-semibold">November</p>
      <div className="grid grid-cols-6 gap-1 text-center">
        {prices.map((p, i) => (
          <div
            key={i}
            className={`rounded-md py-1 text-[10px] leading-tight ${p < 100 ? "bg-good/15 text-good" : p > 130 ? "bg-red-50 text-red-500" : ""} ${i === 8 ? "ring-2 ring-brand" : ""}`}
          >
            <span className="block text-xs font-medium text-ink">{i + 3}</span>${p}
          </div>
        ))}
      </div>
    </div>
  );
}

const features = [
  { title: "Reserve a price for free", sub: "Book when you're ready", text: "Lock tonight's price for 48 hours at no cost while you finalize plans.", image: featureImages.reserve, Ui: ReserveUi },
  { title: "Combine rooms", sub: "Find hidden savings and availability", text: "Split your stay across rooms to unlock dates and prices others miss.", image: featureImages.combine, Ui: CombineUi },
  { title: "Book now, pay later", sub: "Choose when to pay", text: "Pay today or at the property. The choice is yours on eligible stays.", image: featureImages.pay, Ui: PayUi },
  { title: "Track prices", sub: "At your favorite hotels", text: "Save a hotel and get an alert the moment its price drops.", image: featureImages.track, Ui: TrackUi },
  { title: "Compare in the calendar", sub: "See the cheapest nights", text: "Spot the best-value dates at a glance before you commit.", image: featureImages.calendar, Ui: CalendarUi },
];

export default function Features() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % features.length), DURATION);
    return () => clearTimeout(id);
  }, [active, paused]);

  const { Ui } = features[active];

  return (
    <section className="bg-cream py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand">
            Smart tools
          </span>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
            <span className="text-brand">Never miss out</span> on a great deal again
          </h2>
          <p className="mt-3 text-lg text-muted">Smart tools that help you book the best place at the best price, every time.</p>
        </div>

        <div
          className="mt-12 grid gap-8 lg:grid-cols-[400px_1fr]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div role="tablist" aria-label="Features" className="flex flex-col gap-2">
            {features.map((f, i) => {
              const on = i === active;
              return (
                <button
                  key={f.title}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(i)}
                  className={`relative overflow-hidden rounded-2xl p-5 text-left transition ${
                    on ? "bg-white shadow-[0_8px_30px_rgba(24,12,6,0.08)]" : "hover:bg-white/60"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className={`text-sm font-semibold tabular-nums ${on ? "text-brand" : "text-muted/60"}`}>0{i + 1}</span>
                    <div>
                      <p className={`text-lg font-semibold ${on ? "" : "text-ink/70"}`}>{f.title}</p>
                      <p className="text-sm text-muted">{f.sub}</p>
                      {on && <p className="mt-2 text-sm leading-relaxed text-ink/80 animate-fade-up">{f.text}</p>}
                    </div>
                  </div>
                  {on && (
                    <span className="absolute inset-x-0 bottom-0 h-1 bg-lavender">
                      <span
                        key={`${active}-${paused}`}
                        className="block h-full bg-brand"
                        style={{
                          width: paused ? "100%" : undefined,
                          animation: paused ? undefined : `grow ${DURATION}ms linear forwards`,
                        }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="relative min-h-[460px] overflow-hidden rounded-[2rem] bg-night">
            {features.map((f, i) => (
              <Image
                key={f.title}
                src={f.image}
                alt={f.title}
                fill
                sizes="(min-width: 1024px) 760px, 100vw"
                className={`object-cover transition duration-700 ${i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-night/10 to-transparent" />
            <div key={active} className="absolute bottom-8 left-8 animate-fade-up">
              <Ui />
            </div>
          </div>
        </div>

        <a
          href="#app"
          className="group mt-8 flex items-center justify-between rounded-2xl bg-brand px-8 py-5 font-semibold text-white transition hover:bg-brand-dark"
        >
          Unlock exclusive savings on our app
          <ArrowRight className="size-5 transition group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}
