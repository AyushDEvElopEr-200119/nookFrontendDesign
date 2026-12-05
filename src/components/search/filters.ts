import type { Hotel } from "@/lib/hotels";

export type Filters = {
  freeCancellation: boolean;
  payLater: boolean;
  breakfast: boolean;
  beach: boolean;
  stars: number[];
  minRating: number | null;
  amenities: string[];
  minPrice: number | null;
  maxPrice: number | null;
};

export const emptyFilters: Filters = {
  freeCancellation: false,
  payLater: false,
  breakfast: false,
  beach: false,
  stars: [],
  minRating: null,
  amenities: [],
  minPrice: null,
  maxPrice: null,
};

export type SortKey = "best" | "price" | "rating" | "distance" | "starsAsc" | "starsDesc";

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "best", label: "Best match" },
  { key: "price", label: "Lowest price" },
  { key: "rating", label: "Top reviewed" },
  { key: "distance", label: "Distance" },
  { key: "starsAsc", label: "Hotel star class - low to high" },
  { key: "starsDesc", label: "Hotel star class - high to low" },
];

export function applyFilters(hotels: Hotel[], f: Filters) {
  return hotels.filter(
    (h) =>
      (!f.freeCancellation || h.freeCancellation) &&
      (!f.payLater || h.payLater) &&
      (!f.breakfast || h.breakfast) &&
      (!f.beach || h.beach) &&
      (!f.stars.length || f.stars.includes(h.stars)) &&
      (f.minRating === null || h.rating >= f.minRating) &&
      f.amenities.every((a) => h.amenities.includes(a)) &&
      (f.minPrice === null || h.price >= f.minPrice) &&
      (f.maxPrice === null || h.price <= f.maxPrice),
  );
}

export function sortHotels(hotels: Hotel[], key: SortKey) {
  const list = [...hotels];
  const by: Record<SortKey, (a: Hotel, b: Hotel) => number> = {
    best: (a, b) => b.popularity - a.popularity,
    price: (a, b) => a.price - b.price,
    rating: (a, b) => b.rating - a.rating,
    distance: (a, b) => a.distanceKm - b.distanceKm,
    starsAsc: (a, b) => a.stars - b.stars || a.price - b.price,
    starsDesc: (a, b) => b.stars - a.stars || a.price - b.price,
  };
  return list.sort(by[key]);
}

/** Removable labels for every active filter, used for the chips above results. */
export function filterTokens(f: Filters): { label: string; remove: (f: Filters) => Filters }[] {
  const t: { label: string; remove: (f: Filters) => Filters }[] = [];
  if (f.freeCancellation) t.push({ label: "Free cancellation", remove: (x) => ({ ...x, freeCancellation: false }) });
  if (f.payLater) t.push({ label: "Pay later", remove: (x) => ({ ...x, payLater: false }) });
  if (f.breakfast) t.push({ label: "Breakfast included", remove: (x) => ({ ...x, breakfast: false }) });
  if (f.beach) t.push({ label: "Beach / Coast", remove: (x) => ({ ...x, beach: false }) });
  if (f.minRating !== null) t.push({ label: `Rating ${f.minRating}+`, remove: (x) => ({ ...x, minRating: null }) });
  f.stars.forEach((s) => t.push({ label: `${s}-star`, remove: (x) => ({ ...x, stars: x.stars.filter((v) => v !== s) }) }));
  f.amenities.forEach((a) => t.push({ label: a, remove: (x) => ({ ...x, amenities: x.amenities.filter((v) => v !== a) }) }));
  if (f.minPrice !== null || f.maxPrice !== null)
    t.push({
      label: `$${f.minPrice ?? 0} – $${f.maxPrice ?? "max"}`,
      remove: (x) => ({ ...x, minPrice: null, maxPrice: null }),
    });
  return t;
}

export function activeCount(f: Filters) {
  return (
    Number(f.freeCancellation) +
    Number(f.payLater) +
    Number(f.breakfast) +
    Number(f.beach) +
    f.stars.length +
    Number(f.minRating !== null) +
    f.amenities.length +
    Number(f.minPrice !== null || f.maxPrice !== null)
  );
}
