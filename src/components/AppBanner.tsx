import Image from "next/image";
import { BellRing, Percent, Star, Wallet } from "lucide-react";
import StoreButtons from "./StoreButtons";
import { appLifestyleImage } from "@/lib/data";

const perks = [
  { icon: Percent, big: "60%", label: "Save up to" },
  { icon: Wallet, big: "1 tap", label: "Manage your bookings" },
  { icon: BellRing, big: "Live", label: "Track prices" },
];

export default function AppBanner() {
  return (
    <section id="app" className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6">
      <div className="grid overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-lavender via-white to-cream lg:grid-cols-2">
        {/* Photo side */}
        <div className="relative min-h-[420px] lg:min-h-[560px]">
          <Image
            src={appLifestyleImage}
            alt="Traveler relaxing at the airport before a flight"
            fill
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-night/50 to-transparent" />
        </div>

        {/* Content side */}
        <div className="flex flex-col justify-center p-8 md:p-14">
          <span className="w-fit rounded-full bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white">
            Nook app
          </span>
          <h2 className="mt-5 text-4xl font-semibold leading-tight md:text-5xl">
            Unlock exclusive <span className="text-brand">savings</span> on our app
          </h2>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {perks.map(({ icon: Icon, big, label }) => (
              <div key={label} className="rounded-2xl border border-ink/5 bg-white p-4 shadow-sm">
                <Icon className="size-5 text-brand" />
                <p className="mt-3 text-2xl font-bold">{big}</p>
                <p className="text-xs leading-tight text-muted">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <StoreButtons />
          </div>

          <div className="mt-6 flex gap-6 text-xs text-muted">
            {[
              ["4.8", "12,700"],
              ["4.7", "15,700"],
            ].map(([s, c]) => (
              <span key={s} className="flex items-center gap-1.5">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                <b className="text-ink">{s}</b> · {c} reviews
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
