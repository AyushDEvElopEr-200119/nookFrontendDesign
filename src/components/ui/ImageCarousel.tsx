"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ImageCarousel({
  images,
  alt,
  sizes,
  className = "",
}: {
  images: string[];
  alt: string;
  sizes: string;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const go = (e: React.MouseEvent, d: number) => {
    e.preventDefault();
    e.stopPropagation();
    setI((v) => (v + d + images.length) % images.length);
  };

  return (
    <div className={`group/car relative overflow-hidden bg-lavender ${className}`}>
      <div className="flex h-full transition-transform duration-300" style={{ transform: `translateX(-${i * 100}%)` }}>
        {images.map((src, k) => (
          <div key={src + k} className="relative h-full w-full shrink-0">
            {Math.abs(k - i) <= 1 && <Image src={src} alt={k === 0 ? alt : ""} fill sizes={sizes} className="object-cover" />}
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <>
          <button
            onClick={(e) => go(e, -1)}
            aria-label="Previous photo"
            className="absolute left-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow transition group-hover/car:opacity-100"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            onClick={(e) => go(e, 1)}
            aria-label="Next photo"
            className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow transition group-hover/car:opacity-100"
          >
            <ChevronRight className="size-4" />
          </button>
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1">
            {images.slice(0, 6).map((_, k) => (
              <span key={k} className={`size-1.5 rounded-full ${k === Math.min(i, 5) ? "bg-white" : "bg-white/50"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
