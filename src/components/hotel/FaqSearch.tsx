"use client";

import { useState } from "react";
import { Minus, Plus, Search } from "lucide-react";

export default function FaqSearch({ faqs, hotelName }: { faqs: { q: string; a: string }[]; hotelName: string }) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState<string | null>(faqs[0]?.q ?? null);
  const t = term.trim().toLowerCase();
  const list = t ? faqs.filter((f) => f.q.toLowerCase().includes(t) || f.a.toLowerCase().includes(t)) : faqs;

  return (
    <section id="faqs" className="scroll-mt-36 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">FAQs</p>
          <h2 className="mt-1 text-3xl font-semibold">Questions about {hotelName}</h2>
        </div>
        <label className="flex w-full items-center gap-2 rounded-full border border-ink/15 px-4 py-2.5 sm:w-72">
          <Search className="size-4 text-muted" />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search questions"
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
          />
        </label>
      </div>

      <ol className="mt-6 space-y-3">
        {list.map((f) => {
          const isOpen = open === f.q;
          const n = faqs.indexOf(f) + 1;
          return (
            <li key={f.q} className={`rounded-2xl transition ${isOpen ? "bg-cream" : "bg-white ring-1 ring-ink/10"}`}>
              <button onClick={() => setOpen(isOpen ? null : f.q)} aria-expanded={isOpen} className="flex w-full items-center gap-4 p-4 text-left">
                <span className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${isOpen ? "bg-brand text-white" : "bg-cream"}`}>
                  {String(n).padStart(2, "0")}
                </span>
                <span className="flex-1 font-medium">{f.q}</span>
                {isOpen ? <Minus className="size-4" /> : <Plus className="size-4" />}
              </button>
              {isOpen && <p className="px-4 pb-4 pl-16 text-sm leading-relaxed text-ink/80 animate-fade-up">{f.a}</p>}
            </li>
          );
        })}
        {list.length === 0 && <li className="rounded-2xl bg-cream p-6 text-center text-sm text-muted">No questions match &quot;{term}&quot;.</li>}
      </ol>
    </section>
  );
}
