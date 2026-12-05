import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronRight, Moon, Users } from "lucide-react";
import Header from "@/components/Header";
import SearchResults from "@/components/search/SearchResults";
import { searchHotels } from "@/lib/hotels";
import { formatDay, money, nightsBetween, parseQuery } from "@/lib/query";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = parseQuery(await searchParams);
  const { city, matched } = searchHotels(q.city);
  return { title: matched ? `Hotels in ${city.name} | Nook` : "Search hotels | Nook" };
}

export default async function SearchPage({ searchParams }: Props) {
  const parsed = parseQuery(await searchParams);
  const { city, matched, hotels } = searchHotels(parsed.city);
  const query = { ...parsed, city: matched ? city.name : parsed.city };
  const nights = nightsBetween(query.checkIn, query.checkOut);
  const from = Math.min(...hotels.map((h) => h.price));
  const cover = [...hotels].sort((a, b) => b.popularity - a.popularity)[0]?.images[0];

  const chips = [
    { icon: CalendarDays, text: `${formatDay(query.checkIn, { month: "short", day: "numeric" })} → ${formatDay(query.checkOut, { month: "short", day: "numeric" })}` },
    { icon: Moon, text: `${nights} night${nights > 1 ? "s" : ""}` },
    { icon: Users, text: `${query.adults + query.children} guests · ${query.rooms} room${query.rooms > 1 ? "s" : ""}` },
  ];

  return (
    <>
      <Header variant="inner" initial={query} />

      {/* City banner */}
      <section className="relative isolate overflow-hidden bg-night text-white">
        {cover && <Image src={cover} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-35" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/80 to-night/30" />
        <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-8 lg:py-14">
          <nav className="flex items-center gap-1 text-xs text-white/60">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="size-3" /> Hotels
            {matched && (
              <>
                <ChevronRight className="size-3" /> {city.country}
              </>
            )}
          </nav>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            {matched ? (
              <>
                Stays in <span className="text-gold-light">{city.name}</span>
              </>
            ) : (
              "Popular stays"
            )}
          </h1>
          {!matched && query.city && (
            <p className="mt-2 text-sm text-white/70">
              We couldn&apos;t find &quot;{query.city}&quot;. Try London, Paris, Dubai, Istanbul, Singapore or Muscat.
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {chips.map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm backdrop-blur">
                <Icon className="size-4 text-gold-light" /> {text}
              </span>
            ))}
            <span className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-night">
              {hotels.length} stays from {money(from)}
            </span>
          </div>
        </div>
      </section>

      {/* key resets filters/sort when the search itself changes */}
      <SearchResults key={JSON.stringify(query)} hotels={hotels} query={query} />
    </>
  );
}
