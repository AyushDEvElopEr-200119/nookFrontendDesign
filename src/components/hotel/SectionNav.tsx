"use client";

import { useEffect, useState } from "react";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "rooms", label: "Rooms" },
  { id: "reviews", label: "Reviews" },
  { id: "policies", label: "Policies" },
  { id: "faqs", label: "FAQs" },
];

export default function SectionNav() {
  const [active, setActive] = useState("overview");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const current = TABS.findLast((t) => {
        const el = document.getElementById(t.id);
        return el && el.getBoundingClientRect().top < 170;
      });
      setActive(current?.id ?? "overview");
      const first = document.getElementById(TABS[0].id);
      const last = document.getElementById(TABS[TABS.length - 1].id);
      if (first && last) {
        const start = first.offsetTop - 170;
        const end = last.offsetTop + last.offsetHeight - window.innerHeight;
        setProgress(Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start))));
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="sticky top-16 z-40 border-b border-ink/10 bg-white/90 backdrop-blur-md">
      <nav className="no-scrollbar mx-auto flex max-w-[1200px] gap-2 overflow-x-auto px-4 py-3 sm:px-6">
        {TABS.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className={`shrink-0 rounded-full px-4 py-2 text-sm transition ${
              active === t.id ? "bg-ink font-semibold text-white" : "text-ink/70 hover:bg-cream hover:text-ink"
            }`}
          >
            {t.label}
          </a>
        ))}
      </nav>
      <div className="h-0.5 bg-brand transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
    </div>
  );
}
