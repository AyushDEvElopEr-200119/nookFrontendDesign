import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Clock,
  ConciergeBell,
  Dumbbell,
  Info,
  LogIn,
  LogOut,
  MapPin,
  Navigation,
  PawPrint,
  Plane,
  PlusCircle,
  Snowflake,
  Sparkles,
  SquareParking,
  Star,
  Users,
  Utensils,
  Waves,
  Wifi,
  Wine,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LazyMap from "@/components/map/LazyMap";
import HeroGallery from "@/components/hotel/HeroGallery";
import SectionNav from "@/components/hotel/SectionNav";
import BookingWidget from "@/components/hotel/BookingWidget";
import RoomsSection from "@/components/hotel/RoomsSection";
import ReviewsSection from "@/components/hotel/ReviewsSection";
import FaqSearch from "@/components/hotel/FaqSearch";
import MobileBookBar from "@/components/hotel/MobileBookBar";
import { getAllHotels, getHotel, ratingLabel } from "@/lib/hotels";
import { formatDay, nightsBetween, parseQuery, toQueryString } from "@/lib/query";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const AMENITY_ICONS: Record<string, typeof Wifi> = {
  "Free Wi-Fi": Wifi,
  Pool: Waves,
  Parking: SquareParking,
  Restaurant: Utensils,
  "Airport shuttle": Plane,
  Spa: Sparkles,
  Gym: Dumbbell,
  "Air conditioning": Snowflake,
  Bar: Wine,
  "Room service": ConciergeBell,
  "Family rooms": Users,
  "Pet friendly": PawPrint,
};

export function generateStaticParams() {
  return getAllHotels().map((h) => ({ id: h.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = getHotel((await params).id);
  return { title: hotel ? `${hotel.name}, ${hotel.city} | Nook` : "Hotel not found | Nook" };
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-widest text-brand">{children}</p>;
}

export default async function HotelPage({ params, searchParams }: Props) {
  const hotel = getHotel((await params).id);
  if (!hotel) notFound();

  const query = parseQuery(await searchParams);
  const nights = nightsBetween(query.checkIn, query.checkOut);
  const guests = query.adults + query.children;
  const backHref = `/search?${toQueryString({ ...query, city: hotel.city })}`;
  const bookingBase = `/booking/${hotel.id}?${toQueryString(query)}`;
  const has = (a: string) => hotel.amenities.includes(a);

  const facts = [
    { icon: Star, value: hotel.rating.toFixed(1), label: ratingLabel(hotel.rating) },
    { icon: Navigation, value: `${hotel.distanceKm} km`, label: "to city center" },
    { icon: Clock, value: "14:00", label: "check-in from" },
    { icon: BadgeCheck, value: String(hotel.amenities.length), label: "amenities" },
  ];

  const faqs = [
    { q: "Is parking available at the hotel?", a: has("Parking") ? "Yes, on-site parking is available. Charges may apply." : "The hotel doesn't have its own parking, but public parking is nearby." },
    { q: "Is breakfast offered at the hotel?", a: hotel.breakfast ? "Yes. Several rates include breakfast — look for “Breakfast included” when choosing your room." : "Breakfast isn't included in current rates, but there are cafés close by." },
    { q: "Does the hotel allow pets?", a: has("Pet friendly") ? "Yes, pets are welcome on request. Extra charges may apply." : "Pets are not allowed, except assistance animals." },
    { q: "Does the hotel have a swimming pool?", a: has("Pool") ? "Yes, guests can use the hotel pool." : "No, the hotel doesn't have a pool." },
    { q: "What are the check-in and check-out times?", a: "Check-in is from 14:00 and check-out is before 12:00." },
    { q: "Are airport shuttle services available?", a: has("Airport shuttle") ? "Yes, an airport shuttle can be arranged for a fee." : "There's no hotel shuttle, but the front desk can book a taxi for you." },
    { q: "Where is the hotel located?", a: `${hotel.name} is in ${hotel.area}, about ${hotel.distanceKm} km from ${hotel.city} city center.` },
    { q: "What are the hotel's policies for children?", a: "Children of all ages are welcome. Cots and extra beds depend on availability." },
  ];

  const policies = [
    { icon: Info, t: "Check-in instructions", s: "Everything you need for a smooth arrival.", more: "A government-issued photo ID and a card for incidental charges are required at check-in. Special requests are subject to availability. The front desk is open 24 hours." },
    { icon: BadgeCheck, t: "Good to know", s: "House rules and other details.", more: "Quiet hours are from 22:00 to 07:00. Smoking is not allowed in rooms. Extra beds and cots are available on request." },
    { icon: PlusCircle, t: "Optional extras", s: "Paid services you can request.", more: "Airport transfers, late check-out, spa treatments and in-room dining can be arranged for an extra fee." },
  ];

  return (
    <>
      <Header variant="inner" initial={{ ...query, city: hotel.city }} />
      <HeroGallery hotel={hotel} backHref={backHref} />
      <SectionNav />

      <div className="mx-auto grid max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-10 px-4 pb-24 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:pb-10">
        {/* Booking panel: first on mobile, sticky sidebar on desktop */}
        <aside className="order-first pt-8 lg:order-last lg:pt-10">
          <div className="lg:sticky lg:top-36">
            <BookingWidget hotel={hotel} checkIn={query.checkIn} checkOut={query.checkOut} nights={nights} rooms={query.rooms} guests={guests} bookingBase={bookingBase} />
          </div>
        </aside>

        <div className="min-w-0 divide-y divide-ink/10">
          {/* Overview */}
          <section id="overview" className="scroll-mt-36 pb-14 pt-2 lg:pt-10">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map(({ icon: Icon, value, label }) => (
                <div key={label} className="rounded-2xl bg-cream p-4">
                  <Icon className="size-5 text-brand" />
                  <p className="mt-3 text-2xl font-bold">{value}</p>
                  <p className="text-xs text-muted">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <Eyebrow>Overview</Eyebrow>
              <h2 className="mt-1 text-3xl font-semibold">About this stay</h2>
              <p className="mt-4 text-lg leading-relaxed text-ink/80">{hotel.description}</p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {hotel.amenities.map((a) => {
                const Icon = AMENITY_ICONS[a] ?? Sparkles;
                return (
                  <div key={a} className="flex items-center gap-3 rounded-2xl border border-ink/10 p-3 text-sm">
                    <span className="grid size-9 place-items-center rounded-xl bg-lavender text-brand">
                      <Icon className="size-4" />
                    </span>
                    {a}
                  </div>
                );
              })}
            </div>

            <div className="mt-10">
              <h3 className="text-xl font-semibold">Where you&apos;ll be</h3>
              <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                <MapPin className="size-4" /> {hotel.address}
              </p>
              <div className="relative z-0 mt-4 h-80 overflow-hidden rounded-[1.75rem]">
                <LazyMap pins={[{ id: hotel.id, lat: hotel.lat, lng: hotel.lng, label: hotel.name }]} variant="dot" />
                <ul className="absolute bottom-4 left-4 z-[500] w-64 space-y-2 rounded-2xl bg-white/95 p-4 text-sm shadow-xl backdrop-blur">
                  <li className="text-xs font-semibold uppercase tracking-widest text-muted">Nearby</li>
                  {hotel.landmarks.map((l) => (
                    <li key={l.name} className="flex items-center justify-between gap-2">
                      <span className="truncate">{l.name}</span>
                      <b className="shrink-0 text-brand">{l.distance}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <RoomsSection
            hotel={hotel}
            checkIn={query.checkIn}
            checkOut={query.checkOut}
            nights={nights}
            rooms={query.rooms}
            adults={query.adults}
            guests={guests}
            bookingBase={bookingBase}
          />

          <ReviewsSection hotel={hotel} />

          {/* Policies */}
          <section id="policies" className="scroll-mt-36 py-14">
            <Eyebrow>Policies</Eyebrow>
            <h2 className="mt-1 text-3xl font-semibold">Before you go</h2>

            <div className="mt-6 grid overflow-hidden rounded-[1.75rem] bg-night text-white sm:grid-cols-[1fr_auto_1fr]">
              <div className="p-6">
                <LogIn className="size-6 text-gold-light" />
                <p className="mt-3 text-xs uppercase tracking-widest text-white/60">Check-in</p>
                <p className="text-xl font-semibold">{formatDay(query.checkIn)}</p>
                <p className="text-sm text-white/70">From 14:00 to 00:00</p>
              </div>
              <div className="hidden items-center sm:flex">
                <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
                  {nights} night{nights > 1 ? "s" : ""}
                </span>
              </div>
              <div className="p-6 sm:text-right">
                <LogOut className="size-6 text-gold-light sm:ml-auto" />
                <p className="mt-3 text-xs uppercase tracking-widest text-white/60">Check-out</p>
                <p className="text-xl font-semibold">{formatDay(query.checkOut)}</p>
                <p className="text-sm text-white/70">Before 12:00</p>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {policies.map(({ icon: Icon, t, s, more }) => (
                <details key={t} className="group rounded-[1.5rem] bg-cream p-5 open:bg-lavender/60">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <Icon className="size-5 text-brand" />
                    <p className="mt-3 font-semibold">{t}</p>
                    <p className="text-sm text-muted">{s}</p>
                    <span className="mt-3 inline-block text-sm font-semibold text-brand">
                      <span className="group-open:hidden">Read more +</span>
                      <span className="hidden group-open:inline">Show less −</span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{more}</p>
                </details>
              ))}
            </div>
          </section>

          <FaqSearch faqs={faqs} hotelName={hotel.name} />
        </div>
      </div>

      <MobileBookBar price={hotel.price} original={hotel.original} />
      <Footer />
    </>
  );
}
