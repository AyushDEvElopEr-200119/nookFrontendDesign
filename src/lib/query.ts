export type SearchQuery = {
  city: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
};

type RawParams = Record<string, string | string[] | undefined>;

export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const int = (v: string | string[] | undefined, def: number, min: number) => {
  const n = parseInt(first(v) ?? "", 10);
  return Number.isFinite(n) && n >= min ? n : def;
};
const validDate = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

export function parseQuery(sp: RawParams): SearchQuery {
  const today = new Date();
  const checkIn = validDate(first(sp.checkIn)) ?? iso(addDays(today, 7));
  let checkOut = validDate(first(sp.checkOut)) ?? iso(addDays(new Date(checkIn), 3));
  if (checkOut <= checkIn) checkOut = iso(addDays(new Date(checkIn), 1));
  return {
    city: first(sp.city) ?? "",
    checkIn,
    checkOut,
    adults: int(sp.adults, 2, 1),
    children: int(sp.children, 0, 0),
    rooms: int(sp.rooms, 1, 1),
  };
}

export function toQueryString(q: Partial<SearchQuery>) {
  const p = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => {
    if (v !== undefined && v !== "") p.set(k, String(v));
  });
  return p.toString();
}

export function nightsBetween(checkIn: string, checkOut: string) {
  return Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
}

export function formatDay(isoDate: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", opts);
}

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;

/** Only allow same-site relative paths as a post-auth redirect. */
export function safeNext(v: string | string[] | undefined) {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.startsWith("/") && !s.startsWith("//") ? s : "/";
}
