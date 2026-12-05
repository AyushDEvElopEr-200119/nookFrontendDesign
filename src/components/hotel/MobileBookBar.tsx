import { money } from "@/lib/query";

export default function MobileBookBar({ price, original }: { price: number; original?: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-[900] flex items-center justify-between border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <p className="leading-tight">
        {original && <span className="mr-1 text-xs text-muted line-through">{money(original)}</span>}
        <b className="text-lg">{money(price)}</b>
        <span className="text-xs text-muted"> / night</span>
      </p>
      <a href="#book" className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white">
        Compare deals
      </a>
    </div>
  );
}
