"use client";

import Image from "next/image";
import { useState } from "react";
import { Bed, Brush, ConciergeBell, MapPin, Quote, Sparkles, ThumbsDown, ThumbsUp, Utensils, Wallet } from "lucide-react";
import { ratingLabel, type Hotel } from "@/lib/hotels";

const ICONS: Record<string, typeof Bed> = {
  Cleanliness: Brush,
  Location: MapPin,
  Service: ConciergeBell,
  Rooms: Bed,
  Value: Wallet,
  Dining: Utensils,
};

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative size-36">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-white/15" />
        <circle
          cx="64"
          cy="64"
          r={r}
          fill="none"
          stroke="url(#ring)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 10)}
        />
        <defs>
          <linearGradient id="ring" x1="0" x2="1">
            <stop offset="0%" stopColor="#efbf80" />
            <stop offset="100%" stopColor="#00b67a" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 grid place-items-center text-4xl font-bold">{score.toFixed(1)}</span>
    </div>
  );
}

export default function ReviewsSection({ hotel }: { hotel: Hotel }) {
  const [showAll, setShowAll] = useState(false);
  const [helpful, setHelpful] = useState<"up" | "down" | null>(null);
  const reviews = showAll ? hotel.guestReviews : hotel.guestReviews.slice(0, 4);
  const sorted = [...hotel.categories].sort((a, b) => b.score - a.score);

  return (
    <section id="reviews" className="scroll-mt-36 py-14">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">Reviews</p>
      <h2 className="mt-1 text-3xl font-semibold">What guests say</h2>

      <div className="mt-6 grid gap-4 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center rounded-[1.75rem] bg-night p-7 text-white">
          <ScoreRing score={hotel.rating} />
          <p className="mt-3 text-lg font-semibold">{ratingLabel(hotel.rating)}</p>
          <p className="text-sm text-white/60">{hotel.reviews.toLocaleString("en-US")} verified reviews</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {hotel.categories.map((c) => {
            const Icon = ICONS[c.label] ?? Sparkles;
            const top = c.label === sorted[0].label;
            return (
              <div key={c.label} className={`rounded-2xl p-4 ${top ? "bg-lavender" : "bg-cream"}`}>
                <div className="flex items-center justify-between">
                  <Icon className="size-5 text-brand" />
                  {top && <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-white">Top rated</span>}
                </div>
                <p className="mt-3 text-2xl font-bold">{c.score.toFixed(1)}</p>
                <p className="text-sm text-muted">{c.label}</p>
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${c.score * 10}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-lavender to-cream p-6 md:p-8">
        <Quote className="absolute right-6 top-6 size-16 text-brand/10" />
        <p className="flex items-center gap-2 text-sm font-semibold text-brand">
          <Sparkles className="size-4" /> Summary of recent guest reviews
        </p>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed">
          Guests most often praise the <b>{sorted[0].label.toLowerCase()}</b> and <b>{sorted[1].label.toLowerCase()}</b>, mention a friendly
          team, and say {hotel.area} is a handy base for exploring {hotel.city}. A few noted that{" "}
          {sorted[sorted.length - 1].label.toLowerCase()} could be better.
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted">
          Was this helpful?
          <button onClick={() => setHelpful("up")} aria-label="Helpful" className={`rounded-full p-1.5 ${helpful === "up" ? "bg-brand text-white" : "bg-white"}`}>
            <ThumbsUp className="size-3.5" />
          </button>
          <button onClick={() => setHelpful("down")} aria-label="Not helpful" className={`rounded-full p-1.5 ${helpful === "down" ? "bg-brand text-white" : "bg-white"}`}>
            <ThumbsDown className="size-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-4 columns-1 gap-4 md:columns-2">
        {reviews.map((r) => (
          <figure key={r.name + r.date} className="mb-4 break-inside-avoid rounded-[1.5rem] border border-ink/10 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-good/15 px-2.5 py-0.5 text-sm font-bold text-good">{r.score.toFixed(1)}</span>
              <span className="text-xs text-muted">{r.date}</span>
            </div>
            <blockquote className="mt-3 text-[15px] leading-relaxed">&ldquo;{r.text}&rdquo;</blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <Image src={r.avatar} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
              <span className="text-sm leading-tight">
                <b className="block">{r.name}</b>
                <span className="text-xs text-muted">
                  Stayed {r.nights} night{r.nights > 1 ? "s" : ""}
                </span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex items-center justify-between">
        {hotel.guestReviews.length > 4 ? (
          <button onClick={() => setShowAll((s) => !s)} className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand">
            {showAll ? "Show fewer reviews" : `Read all reviews`}
          </button>
        ) : (
          <span />
        )}
        <p className="text-xs text-muted">Sample reviews for demo purposes.</p>
      </div>
    </section>
  );
}
