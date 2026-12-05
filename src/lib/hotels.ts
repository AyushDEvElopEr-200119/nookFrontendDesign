/**
 * Sample hotel inventory. Everything here is generated, deterministic demo data —
 * swap `getHotels` / `getHotel` for real API calls when the backend is ready.
 */
import { u } from "./data";

export type City = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  areas: string[];
  base: number;
  beach?: boolean;
};

export const CITIES: City[] = [
  { name: "London", country: "United Kingdom", lat: 51.5072, lng: -0.1276, base: 150, areas: ["Covent Garden", "Soho", "Kensington", "Shoreditch", "Westminster", "Camden"] },
  { name: "Paris", country: "France", lat: 48.8566, lng: 2.3522, base: 160, areas: ["Le Marais", "Saint-Germain", "Montmartre", "Opéra", "Latin Quarter", "Bastille"] },
  { name: "Dubai", country: "United Arab Emirates", lat: 25.2048, lng: 55.2708, base: 140, beach: true, areas: ["Downtown", "Dubai Marina", "Jumeirah", "Deira", "Business Bay", "Palm Jumeirah"] },
  { name: "Istanbul", country: "Türkiye", lat: 41.0082, lng: 28.9784, base: 90, areas: ["Sultanahmet", "Beyoğlu", "Karaköy", "Beşiktaş", "Kadıköy", "Şişli"] },
  { name: "Singapore", country: "Singapore", lat: 1.2903, lng: 103.8519, base: 170, areas: ["Marina Bay", "Orchard", "Chinatown", "Clarke Quay", "Bugis", "Sentosa"] },
  { name: "Muscat", country: "Oman", lat: 23.588, lng: 58.3829, base: 95, beach: true, areas: ["Azaiba", "Al Khuwair", "Qurum", "Al Mouj", "Ruwi", "Shatti Al Qurum"] },
];

/** Fictional booking providers shown in price comparisons. */
export const PROVIDERS = ["Nook", "TravelHub", "StayFinder", "RoomMarket", "BookEasy"] as const;

export const AMENITIES = [
  "Free Wi-Fi",
  "Pool",
  "Parking",
  "Restaurant",
  "Airport shuttle",
  "Spa",
  "Gym",
  "Air conditioning",
  "Bar",
  "Room service",
  "Family rooms",
  "Pet friendly",
] as const;

export type Offer = {
  provider: string;
  price: number;
  freeCancellation: boolean;
  breakfast: boolean;
  payLater: boolean;
};

export type RoomOption = {
  title: string;
  breakfast: boolean;
  freeCancellation: boolean;
  payLater: boolean;
  price: number;
  original?: number;
  nookOnly?: boolean;
};

export type Room = {
  name: string;
  bed: string;
  sleeps: number;
  size: number;
  features: string[];
  images: string[];
  options: RoomOption[];
};

export type GuestReview = {
  name: string;
  avatar: string;
  date: string;
  nights: number;
  score: number;
  text: string;
};

export type Hotel = {
  id: string;
  name: string;
  city: string;
  country: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  stars: number;
  rating: number;
  reviews: number;
  price: number;
  original?: number;
  memberDeal: boolean;
  offers: Offer[];
  amenities: string[];
  freeCancellation: boolean;
  payLater: boolean;
  breakfast: boolean;
  beach: boolean;
  images: string[];
  description: string;
  rooms: Room[];
  categories: { label: string; score: number }[];
  guestReviews: GuestReview[];
  landmarks: { name: string; distance: string }[];
  distanceKm: number;
  popularity: number;
};

// ---------- deterministic random ----------
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, arr: readonly T[]) => arr[Math.floor(r() * arr.length)];
const shuffle = <T,>(r: () => number, arr: readonly T[]) =>
  [...arr].map((v) => [r(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// ---------- image pools ----------
const EXTERIORS = [
  "photo-1566073771259-6a8506099945",
  "photo-1542314831-068cd1dbfeeb",
  "photo-1551882547-ff40c63fe5fa",
  "photo-1520250497591-112f2f40a3f4",
  "photo-1571896349842-33c89424de2d",
  "photo-1564501049412-61c2a3083791",
  "photo-1445019980597-93fa8acb246c",
  "photo-1582719478250-c89cae4dc85b",
].map((id) => u(id, 1200));

const ROOMS = [
  "photo-1611892440504-42a792e24d32",
  "photo-1590490360182-c33d57733427",
  "photo-1631049307264-da0ec9d70304",
  "photo-1618773928121-c32242e63f39",
  "photo-1566665797739-1674de7a421a",
  "photo-1578683010236-d716f9a3f461",
  "photo-1584132967334-10e028bd69f7",
  "photo-1595576508898-0ad5c879a061",
].map((id) => u(id, 1000));

const AVATARS = [
  "photo-1494790108377-be9c29b29330",
  "photo-1507003211169-0a1dd7228f2d",
  "photo-1438761681033-6461ffad8d80",
  "photo-1500648767791-00dcc994a43e",
  "photo-1544005313-94ddf0286df2",
  "photo-1506794778202-cad84cf45f1d",
  "photo-1534528741775-53994a69daeb",
  "photo-1539571696357-5a69c17a67c6",
].map((id) => u(id, 120));

// ---------- name parts ----------
const PREFIX = ["Azure", "Harbor", "Grand", "Linden", "Velvet", "Cedar", "Oasis", "Ivory", "Golden", "Silver", "Coral", "Maple", "Aurora", "Sapphire", "Willow", "Palm"];
const MIDDLE = ["Bay", "Garden", "Plaza", "Court", "View", "Park", "Crest", "Point", "Square", "Terrace"];
const SUFFIX = ["Hotel", "Suites", "Residences", "House", "Resort", "Inn", "Boutique Hotel", "Hotel & Spa"];

const ROOM_TYPES = [
  { name: "Standard Room, 1 Queen Bed", bed: "1 Queen Bed", sleeps: 2, size: 22 },
  { name: "Deluxe Room, 1 King Bed", bed: "1 King Bed", sleeps: 3, size: 28 },
  { name: "Deluxe Twin", bed: "2 Single Beds", sleeps: 2, size: 28 },
  { name: "Premier Room, 1 King Bed", bed: "1 King Bed", sleeps: 3, size: 34 },
  { name: "Executive Suite, 1 King Bed", bed: "1 King Bed", sleeps: 4, size: 52 },
];

const REVIEW_TEXTS = [
  "Great location and very friendly staff. The room was spotless and the bed was really comfortable.",
  "Breakfast had lots of choice and the rooftop view at sunset was a highlight of the trip.",
  "Good value for money. Check-in was quick and the team helped us book a taxi to the airport.",
  "Quiet area, but only a short walk to restaurants and public transport. Would stay again.",
  "Room was smaller than expected but very clean and modern. Excellent shower.",
  "The pool area was lovely and never too busy. Staff went above and beyond for our anniversary.",
  "Nice place to stay for a short city break. Wi-Fi was fast and reliable.",
  "Spacious rooms, comfortable beds and a helpful front desk. Parking was easy too.",
];
const REVIEWERS = ["Sample guest A.", "Sample guest B.", "Sample guest C.", "Sample guest D.", "Sample guest E.", "Sample guest F.", "Sample guest G.", "Sample guest H."];

export const ratingLabel = (r: number) =>
  r >= 9 ? "Exceptional" : r >= 8.5 ? "Fabulous" : r >= 8 ? "Very good" : r >= 7 ? "Good" : "Pleasant";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function buildHotel(city: City, ci: number, i: number): Hotel {
  const r = rng(ci * 1000 + i * 37 + 11);
  const area = pick(r, city.areas);
  const name = `${pick(r, PREFIX)} ${pick(r, MIDDLE)} ${pick(r, SUFFIX)}`;
  const stars = 2 + Math.floor(r() * 4); // 2–5
  const rating = Math.round((6.8 + r() * 2.9) * 10) / 10;
  const reviews = 40 + Math.floor(r() * 6000);
  const lat = city.lat + (r() - 0.5) * 0.09;
  const lng = city.lng + (r() - 0.5) * 0.12;

  const base = Math.round(city.base * (0.55 + stars * 0.16) * (0.8 + r() * 0.55));
  const offers: Offer[] = shuffle(r, PROVIDERS)
    .slice(0, 3)
    .map((provider) => ({
      provider,
      price: Math.round(base * (0.92 + r() * 0.3)),
      freeCancellation: r() > 0.4,
      breakfast: r() > 0.55,
      payLater: r() > 0.5,
    }))
    .sort((a, b) => a.price - b.price);

  const best = offers[0];
  const original = r() > 0.45 ? Math.round(best.price * (1.12 + r() * 0.3)) : undefined;

  const amenities = shuffle(r, AMENITIES).slice(0, 5 + Math.floor(r() * 6));
  if (stars >= 4 && !amenities.includes("Pool") && r() > 0.3) amenities.push("Pool");

  const images = [
    EXTERIORS[(ci * 3 + i) % EXTERIORS.length],
    ...shuffle(r, ROOMS).slice(0, 4),
    EXTERIORS[(ci + i * 5 + 3) % EXTERIORS.length],
    ...shuffle(r, ROOMS).slice(0, 3),
  ];

  const rooms: Room[] = shuffle(r, ROOM_TYPES)
    .slice(0, 3)
    .sort((a, b) => a.size - b.size)
    .map((rt, ri) => {
      const roomBase = Math.round(best.price * (1 + ri * 0.18));
      const optionDefs = [
        { title: "Room only", breakfast: false, freeCancellation: false, payLater: false, f: 1 },
        { title: "Breakfast included", breakfast: true, freeCancellation: false, payLater: false, f: 1.08 },
        { title: "Breakfast + Free cancellation", breakfast: true, freeCancellation: true, payLater: true, f: 1.16 },
        { title: "Free cancellation", breakfast: false, freeCancellation: true, payLater: true, f: 1.1 },
      ];
      const options = shuffle(r, optionDefs)
        .slice(0, 2 + Math.floor(r() * 3))
        .map((o, oi) => ({
          title: o.title,
          breakfast: o.breakfast,
          freeCancellation: o.freeCancellation,
          payLater: o.payLater,
          price: Math.round(roomBase * o.f),
          original: oi === 0 && r() > 0.5 ? Math.round(roomBase * o.f * 1.25) : undefined,
          nookOnly: oi === 0 && r() > 0.6,
        }))
        .sort((a, b) => a.price - b.price);
      return {
        name: rt.name,
        bed: rt.bed,
        sleeps: rt.sleeps,
        size: rt.size,
        features: shuffle(r, ["Air conditioning", "Free Wi-Fi", "City view", "Minibar", "Rain shower", "Work desk", "Heating"]).slice(0, 3),
        images: shuffle(r, ROOMS).slice(0, 5),
        options,
      };
    });

  const categories = ["Cleanliness", "Location", "Service", "Rooms", "Value", "Dining"].map((label) => ({
    label,
    score: Math.min(10, Math.round((rating - 0.8 + r() * 1.4) * 10) / 10),
  }));

  const guestReviews: GuestReview[] = shuffle(r, REVIEW_TEXTS)
    .slice(0, 5)
    .map((text, k) => ({
      text,
      name: REVIEWERS[(i + k) % REVIEWERS.length],
      avatar: AVATARS[(i + k) % AVATARS.length],
      date: `Nov ${3 + k * 5}, 2026`,
      nights: 1 + Math.floor(r() * 5),
      score: Math.min(10, Math.round((rating - 1 + r() * 2) * 10) / 10),
    }));

  const distanceKm = Math.round(haversineKm(city, { lat, lng }) * 10) / 10;

  return {
    id: `${slug(city.name)}-${i + 1}`,
    name,
    city: city.name,
    country: city.country,
    area,
    address: `${10 + Math.floor(r() * 180)} ${pick(r, MIDDLE)} Street, ${area}, ${city.name}`,
    lat,
    lng,
    stars,
    rating,
    reviews,
    price: best.price,
    original,
    memberDeal: r() > 0.75,
    offers,
    amenities,
    freeCancellation: offers.some((o) => o.freeCancellation),
    payLater: offers.some((o) => o.payLater),
    breakfast: offers.some((o) => o.breakfast),
    beach: !!city.beach && r() > 0.45,
    images,
    description: `Set in ${area}, ${name} puts you close to the best of ${city.name}. Unwind in bright, modern rooms, start the day with a generous breakfast and enjoy ${amenities
      .slice(0, 3)
      .join(", ")
      .toLowerCase()} during your stay. The friendly team at the 24-hour front desk is happy to help with tours, transfers and dinner tips.`,
    rooms,
    categories,
    guestReviews,
    landmarks: [
      { name: `${city.name} city center`, distance: `${distanceKm} km` },
      { name: `${pick(r, city.areas)} market`, distance: `${(0.4 + r() * 2).toFixed(1)} km` },
      { name: `${city.name} International Airport`, distance: `${(12 + r() * 20).toFixed(0)} km` },
    ],
    distanceKm,
    popularity: rating * Math.log10(reviews + 10) + r(),
  };
}

const ALL: Hotel[] = CITIES.flatMap((c, ci) => Array.from({ length: 14 }, (_, i) => buildHotel(c, ci, i)));

export function getAllHotels() {
  return ALL;
}

export function getHotel(id: string) {
  return ALL.find((h) => h.id === id);
}

export function findCity(query: string | undefined) {
  if (!query) return undefined;
  const q = query.trim().toLowerCase();
  return CITIES.find((c) => c.name.toLowerCase() === q) ?? CITIES.find((c) => c.name.toLowerCase().startsWith(q));
}

/** Hotels for a destination. Unknown destinations fall back to a mix of popular hotels. */
export function searchHotels(query: string | undefined) {
  const city = findCity(query);
  if (city) return { city, matched: true, hotels: ALL.filter((h) => h.city === city.name) };
  return { city: CITIES[0], matched: false, hotels: [...ALL].sort((a, b) => b.popularity - a.popularity).slice(0, 24) };
}
