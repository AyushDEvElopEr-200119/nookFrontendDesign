import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BellRing, Heart, Lock, Star } from "lucide-react";
import Logo from "@/components/Logo";

const PERKS = [
  { icon: Lock, t: "Member-only prices", s: "Save up to 10% on thousands of stays." },
  { icon: BellRing, t: "Price alerts", s: "We'll tell you when a hotel gets cheaper." },
  { icon: Heart, t: "Saved lists", s: "Keep your favourites on every device." },
];

export default function AuthShell({
  image,
  eyebrow,
  quote,
  children,
}: {
  image: string;
  eyebrow: string;
  quote: { text: string; name: string; trip: string };
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form side */}
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="size-4" /> Back to Nook
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-xs text-muted">© {new Date().getFullYear()} Nook · Privacy · Terms · Help</p>
      </div>

      {/* Image side */}
      <div className="relative hidden overflow-hidden lg:block">
        <Image src={image} alt="" fill priority sizes="55vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-night/10" />
        <div className="absolute inset-0 flex flex-col justify-between p-10 text-white">
          <span className="self-start rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold backdrop-blur">{eyebrow}</span>

          <div className="space-y-5">
            <figure className="max-w-md animate-fade-up rounded-3xl bg-white/10 p-6 backdrop-blur-md ring-1 ring-white/20">
              <div className="flex gap-0.5 text-[#ffc94d]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 text-lg leading-snug">&ldquo;{quote.text}&rdquo;</blockquote>
              <figcaption className="mt-3 text-sm text-white/70">
                <b className="text-white">{quote.name}</b> · {quote.trip}
              </figcaption>
            </figure>

            <ul className="grid gap-3 xl:grid-cols-3">
              {PERKS.map(({ icon: Icon, t, s }) => (
                <li key={t} className="rounded-2xl bg-night/60 p-4 backdrop-blur ring-1 ring-white/10">
                  <span className="grid size-9 place-items-center rounded-xl bg-brand">
                    <Icon className="size-4" />
                  </span>
                  <p className="mt-3 font-semibold">{t}</p>
                  <p className="text-sm text-white/65">{s}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
