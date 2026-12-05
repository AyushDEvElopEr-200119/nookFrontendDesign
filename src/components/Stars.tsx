import { Star } from "lucide-react";

export function Stars({ count, className = "size-3 text-ink/60" }: { count: number; className?: string }) {
  return (
    <span className="flex items-center gap-px">
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} className={`${className} fill-current`} />
      ))}
    </span>
  );
}

/** Green square stars, used for review-site style ratings. */
export function ScoreStars({ size = "size-5" }: { size?: string }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={`grid ${size} place-items-center bg-good`}>
          <Star className="size-3/4 fill-white text-white" />
        </span>
      ))}
    </span>
  );
}
