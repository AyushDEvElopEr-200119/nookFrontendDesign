function Apple() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8 2.3-1.3 3.1-2.5c1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1ZM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.3-.6 3-1.3Z" />
    </svg>
  );
}

function Play() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path d="M4 2.5v19l10-9.5L4 2.5Z" fill="#00d7fe" />
      <path d="M4 2.5 14 12l3-3L5.5 2.1c-.6-.3-1.1-.1-1.5.4Z" fill="#00f076" />
      <path d="M4 21.5 14 12l3 3-11.5 6.4c-.6.3-1.1.2-1.5-.4Z" fill="#ff3a44" />
      <path d="m17 9-3 3 3 3 3.4-1.9c.9-.5.9-1.7 0-2.2L17 9Z" fill="#ffd500" />
    </svg>
  );
}

export default function StoreButtons({ size = "md" }: { size?: "sm" | "md" }) {
  const pad = size === "sm" ? "h-9 px-3" : "h-11 px-4";
  return (
    <div className="flex flex-wrap gap-3">
      {[
        { icon: <Apple />, top: "Download on the", label: "App Store" },
        { icon: <Play />, top: "Get it on", label: "Google Play" },
      ].map((b) => (
        <a key={b.label} href="#" className={`flex items-center gap-2 rounded-lg border border-white/30 bg-black text-white ${pad}`}>
          {b.icon}
          <span className="leading-none">
            <span className="block text-[9px] uppercase">{b.top}</span>
            <span className="text-sm font-semibold">{b.label}</span>
          </span>
        </a>
      ))}
    </div>
  );
}
