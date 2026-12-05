import Link from "next/link";

/**
 * Nook logo — rounded monoline "nook" wordmark with the orange dot in the second "o",
 * and the Arabic name "نوك" centred underneath.
 */
export function LogoMark({ light = false, className = "h-7 w-auto" }: { light?: boolean; className?: string }) {
  const stroke = light ? "#ffffff" : "var(--color-brand)";
  return (
    <svg viewBox="26 26 776 318" className={className} role="img" aria-label="nook">
      <g fill="none" stroke={stroke} strokeWidth="35" strokeLinecap="round" strokeLinejoin="round">
        {/* n */}
        <path d="M62 308V230.5a85.5 85.5 0 0 1 171 0V308" />
        {/* o */}
        <circle cx="360.5" cy="226.5" r="81" />
        {/* o */}
        <circle cx="568" cy="226.5" r="81" />
        {/* k */}
        <path d="M694 64v244" />
        <path d="M768 146l-62 76 68 84" />
      </g>
      <circle cx="568" cy="226.5" r="26" fill="var(--color-gold)" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex shrink-0 flex-col items-center" aria-label="Nook home">
      <LogoMark light={light} className="h-[26px] w-auto" />
      <span lang="ar" dir="rtl" className="mt-0.5 font-arabic text-[14px] font-medium leading-none text-gold">
        نوك
      </span>
    </Link>
  );
}
