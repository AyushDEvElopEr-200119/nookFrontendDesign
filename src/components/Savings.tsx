"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BarChart3, Medal, SearchCheck } from "lucide-react";
import StoreButtons from "./StoreButtons";

const TARGET = 6_300_000;

const steps = [
  { icon: SearchCheck, title: "We find exclusive deals", text: "with discounts up to 45%" },
  { icon: BarChart3, title: "And compare top travel sites", text: "so you don't have to" },
  { icon: Medal, title: "Then you book the best", text: "with us or another site" },
];

function useCountUp(target: number, start: boolean, ms = 1600) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, ms]);
  return value;
}

export default function Savings() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const saved = useCountUp(TARGET, visible);

  return (
    <section id="how" className="relative overflow-hidden bg-night py-24 text-white">
      {/* glow */}
      <div className="pointer-events-none absolute -left-40 top-10 size-[480px] rounded-full bg-brand/40 blur-[120px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 size-[360px] rounded-full bg-gold/20 blur-[120px]" />

      <div ref={ref} className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-lavender/70">Last month our travelers saved</p>
            <p className="mt-3 bg-gradient-to-r from-white via-gold-light to-gold bg-clip-text text-6xl font-bold tabular-nums tracking-tight text-transparent md:text-8xl">
              ${saved.toLocaleString("en-US")}
            </p>
          </div>
          <p className="max-w-md text-lg text-white/70 lg:justify-self-end">
            That&apos;s real money back in real pockets. Here&apos;s how we get you the lowest price in three steps.
          </p>
        </div>

        <ol className="relative mt-16 grid gap-6 md:grid-cols-3">
          {/* connector line */}
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-white/25 to-transparent md:block" />
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              style={{ animationDelay: `${i * 150}ms` }}
              className={`relative ${visible ? "animate-fade-up" : "opacity-0"}`}
            >
              <div className="relative z-10 flex size-14 items-center justify-center rounded-2xl bg-brand shadow-[0_0_0_6px_var(--color-night)]">
                <Icon className="size-6" />
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:border-white/25 hover:bg-white/10">
                <span className="text-sm font-semibold text-lavender/60">Step 0{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold">{title}</h3>
                <p className="mt-1 text-white/60">{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-full border border-white/10 bg-white/5 py-3 pl-8 pr-3 sm:flex-row sm:items-center max-sm:rounded-3xl max-sm:p-6">
          <p className="flex items-center gap-3 text-lg font-semibold">
            Access our best deals on our app <ArrowRight className="size-5 text-lavender" />
          </p>
          <StoreButtons size="sm" />
        </div>
      </div>
    </section>
  );
}
