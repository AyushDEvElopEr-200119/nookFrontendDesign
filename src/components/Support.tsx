import Image from "next/image";
import { Check } from "lucide-react";
import { ScoreStars } from "./Stars";
import { u } from "@/lib/data";

const points = [
  { title: "Real travel experts", text: "Our team has been there and done it." },
  { title: "Always there for you", text: "Some of the fastest response times in the industry." },
  { title: "Efficient and effective", text: "We do the hard work, so you don't have to." },
];

const photos = [
  { src: u("photo-1534351590666-13e3e96b5017", 500), cls: "col-span-1 row-span-2" },
  { src: u("photo-1497366216548-37526070297c", 700), cls: "col-span-2 row-span-2" },
  { src: u("photo-1556761175-5973dc0f32e7", 700), cls: "col-span-2 row-span-2" },
  { src: u("photo-1522071820081-009f0129c71c", 500), cls: "col-span-1 row-span-2" },
];

export default function Support() {
  return (
    <section id="support" className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium">
          <ScoreStars size="size-5" /> Rated excellent
        </div>
        <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-5xl">
          <span className="text-brand">Exceptional</span> customer
          <br />
          support 24/7
        </h2>
        <ul className="mt-8 space-y-5">
          {points.map((p) => (
            <li key={p.title} className="flex gap-3">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-good text-white">
                <Check className="size-3" strokeWidth={3} />
              </span>
              <div>
                <p className="font-semibold">{p.title}</p>
                <p className="text-sm text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid h-[420px] grid-cols-3 grid-rows-4 gap-3">
        {photos.map((p) => (
          <div key={p.src} className={`relative overflow-hidden rounded-xl bg-lavender ${p.cls}`}>
            <Image src={p.src} alt="" fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}
