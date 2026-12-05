"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* ---- local-date helpers (no UTC shifting) ---- */
const pad = (n: number) => String(n).padStart(2, "0");
export const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const shiftKey = (k: string, days: number) => {
  const d = parseKey(k);
  d.setDate(d.getDate() + days);
  return keyOf(d);
};
export const nightsBetweenKeys = (a: string, b: string) => Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86400000);

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday-first
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array.from({ length: lead }, () => null), ...Array.from({ length: days }, (_, i) => keyOf(new Date(year, month, i + 1)))];
}

export type Phase = "start" | "end";

export default function RangeCalendar({
  start,
  end,
  phase,
  minKey,
  onPick,
}: {
  start: string;
  end: string | null;
  phase: Phase;
  minKey: string;
  onPick: (key: string) => void;
}) {
  const s = parseKey(start);
  const [view, setView] = useState({ y: s.getFullYear(), m: s.getMonth() });
  const [hover, setHover] = useState<string | null>(null);

  const min = parseKey(minKey);
  const canPrev = view.y > min.getFullYear() || (view.y === min.getFullYear() && view.m > min.getMonth());
  const move = (n: number) =>
    setView((v) => {
      const d = new Date(v.y, v.m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  // While choosing the end date, preview the range up to the hovered day.
  const rangeEnd = phase === "end" && hover && hover > start ? hover : end;
  const todayKey = keyOf(new Date());

  const months = [0, 1].map((o) => {
    const d = new Date(view.y, view.m + o, 1);
    return { y: d.getFullYear(), m: d.getMonth(), label: d.toLocaleDateString("en-US", { month: "long", year: "numeric" }) };
  });

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => move(-1)}
        disabled={!canPrev}
        aria-label="Previous month"
        className="absolute left-0 top-0 grid size-9 place-items-center rounded-full hover:bg-cream disabled:opacity-25"
      >
        <ChevronLeft className="size-5" />
      </button>
      <button type="button" onClick={() => move(1)} aria-label="Next month" className="absolute right-0 top-0 grid size-9 place-items-center rounded-full hover:bg-cream">
        <ChevronRight className="size-5" />
      </button>

      <div className="grid gap-8 md:grid-cols-2" onMouseLeave={() => setHover(null)}>
        {months.map((mo, mi) => (
          <div key={mo.label} className={mi === 1 ? "hidden md:block" : ""}>
            <p className="flex h-9 items-center justify-center text-[15px] font-semibold">{mo.label}</p>
            <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-muted">
              {WEEKDAYS.map((w) => (
                <span key={w} className="py-1">
                  {w}
                </span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-y-1">
              {monthCells(mo.y, mo.m).map((k, i) => {
                if (!k) return <span key={`e${i}`} />;
                const disabled = k < minKey;
                const isStart = k === start;
                const isEnd = k === rangeEnd;
                const inRange = !!rangeEnd && k > start && k < rangeEnd;
                const col = i % 7;
                const band = inRange || ((isStart || isEnd) && !!rangeEnd && start !== rangeEnd);
                return (
                  <div
                    key={k}
                    className={`relative h-10 ${band ? "bg-lavender" : ""} ${isStart && rangeEnd ? "rounded-l-full" : ""} ${isEnd ? "rounded-r-full" : ""} ${
                      inRange && col === 0 ? "rounded-l-xl" : ""
                    } ${inRange && col === 6 ? "rounded-r-xl" : ""}`}
                  >
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onPick(k)}
                      onMouseEnter={() => setHover(k)}
                      aria-label={parseKey(k).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                      aria-pressed={isStart || isEnd}
                      className={`relative mx-auto grid size-10 place-items-center rounded-full text-sm transition ${
                        isStart || isEnd
                          ? "bg-brand font-semibold text-white shadow-[0_4px_12px_rgba(11,75,65,0.35)]"
                          : disabled
                            ? "cursor-not-allowed text-ink/25 line-through"
                            : inRange
                              ? "text-brand hover:bg-white"
                              : "hover:bg-cream hover:ring-1 hover:ring-ink/15"
                      }`}
                    >
                      {parseKey(k).getDate()}
                      {k === todayKey && !isStart && !isEnd && <span className="absolute bottom-1 size-1 rounded-full bg-brand" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
