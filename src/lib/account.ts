/**
 * Demo account + saved-stays store, kept in localStorage so it survives reloads.
 * Swap for real auth / API calls when a backend exists.
 */
import { useSyncExternalStore } from "react";

export type DemoUser = { name: string; email: string };
export type SavedStay = {
  id: string;
  savedAt: number;
  savedPrice: number;
  checkIn: string;
  checkOut: string;
  adults: number;
  rooms: number;
  alert: boolean;
};
export type AlertSettings = { email: boolean; push: boolean; threshold: 5 | 10 | 20; digest: "instant" | "daily" | "weekly" };

type State = { user: DemoUser | null; saved: SavedStay[]; settings: AlertSettings; introSeen: boolean };

const KEY = "nook-account-v1";
const DEFAULT: State = {
  user: null,
  saved: [],
  settings: { email: true, push: false, threshold: 5, digest: "instant" },
  introSeen: false,
};

let state: State = DEFAULT;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    /* ignore corrupt storage */
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    listeners.forEach((l) => l());
  });
}

function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  load();
  state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full / blocked */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  load();
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => {
  load();
  return state;
};
const serverSnapshot = () => DEFAULT;

/** Returns null until the client store is read, so server and first client render match. */
export function useAccount() {
  const s = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return { ...s, ready };
}

export const account = {
  signIn: (user: DemoUser) => set({ user }),
  signOut: () => set({ user: null }),
  isSaved: (id: string) => snapshot().saved.some((s) => s.id === id),
  toggleSave: (stay: Omit<SavedStay, "savedAt" | "alert">) =>
    set((s) =>
      s.saved.some((x) => x.id === stay.id)
        ? { saved: s.saved.filter((x) => x.id !== stay.id) }
        : { saved: [{ ...stay, savedAt: Date.now(), alert: true }, ...s.saved] },
    ),
  remove: (id: string) => set((s) => ({ saved: s.saved.filter((x) => x.id !== id) })),
  restore: (stay: SavedStay) => set((s) => ({ saved: [stay, ...s.saved.filter((x) => x.id !== stay.id)] })),
  update: (id: string, patch: Partial<SavedStay>) => set((s) => ({ saved: s.saved.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
  setSettings: (patch: Partial<AlertSettings>) => set((s) => ({ settings: { ...s.settings, ...patch } })),
  dismissIntro: () => set({ introSeen: true }),
};

/* ---------- Simulated price tracking (demo data) ---------- */
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** 14-day price history ending at the current tracked price. */
export function priceHistory(id: string, savedPrice: number) {
  let seed = hash(id);
  const rand = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0) % 1000) / 1000;
  const drift = -0.24 + rand() * 0.32; // between −24% and +8% overall
  const pts: number[] = [];
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const noise = i === 0 || i === 13 ? 0 : (rand() - 0.5) * 0.06;
    pts.push(Math.max(20, Math.round(savedPrice * (1 + drift * t + noise))));
  }
  return pts;
}
