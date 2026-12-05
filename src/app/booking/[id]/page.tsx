import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingSummary, { type StaySelection } from "@/components/booking/BookingSummary";
import { getHotel } from "@/lib/hotels";
import { nightsBetween, parseQuery, toQueryString } from "@/lib/query";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const num = (v: string | string[] | undefined) => {
  const n = parseInt(Array.isArray(v) ? v[0] : (v ?? ""), 10);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const hotel = getHotel((await params).id);
  return { title: hotel ? `Review your booking · ${hotel.name} | Nook` : "Booking | Nook" };
}

export default async function BookingPage({ params, searchParams }: Props) {
  const hotel = getHotel((await params).id);
  if (!hotel) notFound();

  const sp = await searchParams;
  const query = parseQuery(sp);
  const nights = nightsBetween(query.checkIn, query.checkOut);

  const roomIdx = num(sp.room);
  const room = roomIdx !== undefined ? hotel.rooms[roomIdx] : undefined;
  let selection: StaySelection;

  if (room) {
    const opt = room.options[Math.min(num(sp.rate) ?? 0, room.options.length - 1)];
    selection = {
      roomName: room.name,
      rateName: opt.title,
      provider: "Nook",
      pricePerNight: opt.price,
      original: opt.original,
      breakfast: opt.breakfast,
      freeCancellation: opt.freeCancellation,
      payLater: opt.payLater,
      image: room.images[0] ?? hotel.images[0],
      specs: [room.bed, `Sleeps ${room.sleeps}`, `${room.size} m²`],
    };
  } else {
    const offer = hotel.offers[Math.min(num(sp.offer) ?? 0, hotel.offers.length - 1)];
    selection = {
      roomName: hotel.rooms[0]?.name ?? "Best available room",
      rateName: "Best available rate",
      provider: offer.provider,
      pricePerNight: offer.price,
      original: offer.provider === "Nook" ? hotel.original : undefined,
      breakfast: offer.breakfast,
      freeCancellation: offer.freeCancellation,
      payLater: offer.payLater,
      image: hotel.rooms[0]?.images[0] ?? hotel.images[0],
      specs: hotel.rooms[0] ? [hotel.rooms[0].bed, `Sleeps ${hotel.rooms[0].sleeps}`, `${hotel.rooms[0].size} m²`] : [],
    };
  }

  return (
    <>
      <Header variant="inner" initial={{ ...query, city: hotel.city }} />
      <BookingSummary
        hotel={{
          id: hotel.id,
          name: hotel.name,
          city: hotel.city,
          country: hotel.country,
          area: hotel.area,
          address: hotel.address,
          stars: hotel.stars,
          rating: hotel.rating,
          reviews: hotel.reviews,
          image: hotel.images[0],
        }}
        selection={selection}
        query={query}
        nights={nights}
        hotelHref={`/hotel/${hotel.id}?${toQueryString(query)}`}
      />
      <Footer />
    </>
  );
}
