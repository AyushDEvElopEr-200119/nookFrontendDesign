import Image from "next/image";
import { Quote } from "lucide-react";
import { reviews } from "@/lib/data";
import { ScoreStars } from "./Stars";

const tints = ["bg-white", "bg-lavender", "bg-cream", "bg-white"];

function Row({ items, reverse = false }: { items: typeof reviews; reverse?: boolean }) {
  // Two identical halves so the -50% marquee loops seamlessly on wide screens.
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div
        className={`flex w-max gap-5 py-3 hover:[animation-play-state:paused] ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {loop.map((r, i) => {
          return (
            <figure
              key={i}
              className={`flex w-80 shrink-0 flex-col gap-4 rounded-3xl border border-ink/5 p-6 shadow-[0_2px_16px_rgba(24,12,6,0.05)] transition hover:-translate-y-1 ${
                tints[i % tints.length]
              }`}
            >
              <div className="flex items-center justify-between">
                <ScoreStars size="size-4" />
                <Quote className="size-6 fill-brand/15 text-brand/30" />
              </div>
              <blockquote className="flex-1 text-[15px] leading-relaxed">{r.text}</blockquote>
              <figcaption className="flex items-center gap-3 border-t border-ink/5 pt-4">
                <Image
                  src={r.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover ring-2 ring-white"
                />
                <span className="text-sm leading-tight">
                  <span className="block font-semibold">{r.name}</span>
                  <span className="text-xs text-muted">Verified stay · 1 day ago</span>
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export default function Reviews() {
  const half = Math.ceil(reviews.length / 2);
  return (
    <section className="py-24">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 sm:px-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-block rounded-full bg-lavender px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand">
            Reviews
          </span>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
            And they <span className="text-brand">love talking</span>
            <br />
            about us <span className="font-normal text-muted">(in a good way)</span>
          </h2>
        </div>

        <div className="flex items-center gap-5 rounded-3xl bg-ink p-5 pr-7 text-white">
          <span className="text-5xl font-bold">4.4</span>
          <div>
            <ScoreStars size="size-5" />
            <p className="mt-1.5 text-sm text-white/70">32,900 verified customer reviews</p>
          </div>
        </div>
      </div>

      <div className="mt-14 space-y-3">
        <Row items={reviews.slice(0, half)} />
        <Row items={reviews.slice(half)} reverse />
      </div>
    </section>
  );
}
