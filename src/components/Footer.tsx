"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import Logo from "./Logo";
import StoreButtons from "./StoreButtons";
import { ScoreStars } from "./Stars";
import Link from "next/link";
import { footerCtaImage } from "@/lib/data";
import { CITIES, getAllHotels } from "@/lib/hotels";

const topHotels = CITIES.map((c) => {
  const best = getAllHotels()
    .filter((h) => h.city === c.name)
    .sort((a, b) => b.popularity - a.popularity)[0];
  return { label: `${best.name} ${c.name}`, href: `/hotel/${best.id}` };
});
const popularSearches = CITIES.map((c) => ({ label: `Hotels in ${c.name}`, href: `/search?city=${encodeURIComponent(c.name)}` }));

const cols = [
  { title: "Product", links: ["Affiliate program", "Cookie preferences", "Cookie policy", "Privacy policy", "Terms of use"] },
  { title: "Company", links: ["About us", "Blog", "Careers", "How Nook works"] },
  { title: "Contact", links: ["Get help", "Partnerships", "Contact us"] },
];

const socials = [
  { label: "Instagram", path: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" },
  { label: "Facebook", path: "M14 8h3V4h-3a4 4 0 0 0-4 4v2H8v4h2v7h4v-7h3l1-4h-4V8Z" },
  { label: "LinkedIn", path: "M4 9h4v12H4V9Zm2-6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm4 6h4v2c.6-1.1 2-2.2 4-2.2 3.4 0 4 2.2 4 5V21h-4v-6c0-1.4 0-3-2-3s-2 1.5-2 3v6h-4V9Z" },
];

export default function Footer() {
  const [tab, setTab] = useState<"hotels" | "searches">("hotels");
  const list = tab === "hotels" ? topHotels : popularSearches;

  return (
    <footer className="bg-night text-white">
      {/* CTA band with photo */}
      <div className="mx-auto max-w-[1200px] px-4 pt-16 sm:px-6">
        <div className="relative isolate overflow-hidden rounded-[2rem]">
          <Image src={footerCtaImage} alt="" fill sizes="1200px" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night/90 via-night/60 to-transparent" />
          <div className="flex flex-col items-start gap-6 px-8 py-14 md:px-14 md:py-20">
            <h2 className="max-w-lg text-4xl font-semibold leading-tight md:text-5xl">Ready to find your perfect nook?</h2>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-night transition hover:bg-lavender"
            >
              <Search className="size-4" /> Start searching
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
          {/* Brand column */}
          <div>
            <Logo light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
              Compare prices from hundreds of travel sites and book the best hotel deal, with no hidden fees.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <ScoreStars size="size-5" />
              <span className="text-xs text-white/60">Rated 4.4 · 32,900 reviews</span>
            </div>
            <div className="mt-6">
              <StoreButtons size="sm" />
            </div>
            <div className="mt-6 flex gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href="#"
                  aria-label={s.label}
                  className="grid size-10 place-items-center rounded-full border border-white/15 text-white transition hover:border-white hover:bg-white hover:text-night"
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
                    <path d={s.path} fillRule="evenodd" />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {cols.map((c) => (
              <div key={c.title}>
                <h4 className="text-xs font-semibold uppercase tracking-widest text-white/40">{c.title}</h4>
                <ul className="mt-4 space-y-3 text-sm">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="text-white/80 transition hover:text-white">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Top hotels / popular searches as chips */}
        <div className="mt-14 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <div className="flex w-fit gap-1 rounded-full bg-white/5 p-1 text-sm font-semibold">
            {(
              [
                ["hotels", "Top hotels"],
                ["searches", "Popular searches"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`rounded-full px-4 py-2 transition ${tab === key ? "bg-white text-night" : "text-white/60 hover:text-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <ul className="mt-5 flex flex-wrap gap-2">
            {list.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group flex items-center gap-1 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:border-white/40 hover:text-white"
                >
                  {l.label}
                  <ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Giant wordmark */}
      <div className="relative overflow-hidden">
        <p
          aria-hidden
          className="select-none bg-gradient-to-b from-white/15 to-transparent bg-clip-text text-center text-[28vw] font-bold leading-[0.8] tracking-tighter text-transparent"
        >
          nook
        </p>
        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-[1200px] items-center justify-between px-4 pb-6 text-sm text-white/50 sm:px-6">
          <span>© {new Date().getFullYear()} Nook. All rights reserved.</span>
          <span>Made for travelers</span>
        </div>
      </div>
    </footer>
  );
}
