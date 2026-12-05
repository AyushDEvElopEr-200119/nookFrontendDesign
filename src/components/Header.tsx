"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, Menu, X } from "lucide-react";
import Logo from "./Logo";
import SearchBar from "./SearchBar";
import type { SearchQuery } from "@/lib/query";
import { useAccount } from "@/lib/account";

export default function Header({ variant = "home", initial }: { variant?: "home" | "inner"; initial?: Partial<SearchQuery> }) {
  const inner = variant === "inner";
  const [scrolled, setScrolled] = useState(inner);
  const [open, setOpen] = useState(false);
  const { user, saved } = useAccount();

  useEffect(() => {
    if (inner) return;
    const onScroll = () => setScrolled(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [inner]);

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow ${scrolled ? "shadow-[0_1px_0_rgba(24,12,6,0.08)]" : ""}`}
    >
      <div className={`mx-auto flex h-16 items-center gap-6 px-4 sm:px-6 ${inner ? "max-w-none lg:px-8" : "max-w-[1200px]"}`}>
        <Logo />

        <div className={`hidden flex-1 transition-opacity duration-200 lg:block ${scrolled ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <div className="max-w-2xl">
            <SearchBar compact initial={initial} />
          </div>
        </div>
        <div className="flex-1 lg:hidden" />

        <nav className="hidden shrink-0 items-center gap-6 whitespace-nowrap text-sm font-medium md:flex">
          {!scrolled && <a href="/#how" className="hover:text-brand">How Nook works</a>}
          {!scrolled && <a href="/#support" className="hover:text-brand">Support 24/7</a>}
          <Link href="/user/alerts" className="flex items-center gap-1.5 hover:text-brand">
            <Heart className={`size-4 ${saved.length ? "fill-brand text-brand" : ""}`} /> My list
            {saved.length > 0 && <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">{saved.length}</span>}
          </Link>
          <button className="flex items-center gap-1.5 hover:text-brand">
            <span className="grid size-4 place-items-center rounded-full bg-lavender text-[9px]">$</span> USD
          </button>
          {user ? (
            <Link href="/user/alerts" aria-label="Your account" className="grid size-9 place-items-center rounded-full bg-brand font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </Link>
          ) : (
            <>
              <Link href="/signin" className="hover:text-brand">Sign in</Link>
              <Link href="/signup" className="rounded-full bg-ink px-4 py-2 text-white transition hover:bg-brand">Sign up</Link>
            </>
          )}
        </nav>

        <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-ink/10 px-4 pb-4 md:hidden">
          {inner && (
            <div className="py-3">
              <SearchBar initial={initial} />
            </div>
          )}
          {[
            ["How Nook works", "/#how"],
            ["Support 24/7", "/#support"],
            ["My list", "/user/alerts"],
            ["USD", "#"],
            ["Sign in", "/signin"],
            ["Create an account", "/signup"],
          ].map(([l, href]) => (
            <Link key={l} href={href} onClick={() => setOpen(false)} className="block py-3 font-medium">
              {l}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
