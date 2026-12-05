"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export default function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          if (navigator.share) await navigator.share({ url: location.href, title: document.title });
          else {
            await navigator.clipboard.writeText(location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }
        } catch {
          /* user cancelled */
        }
      }}
      className="flex items-center gap-1.5 text-sm font-medium hover:text-brand"
    >
      {copied ? <Check className="size-4 text-good" /> : <Share2 className="size-4" />} {copied ? "Link copied" : "Share"}
    </button>
  );
}
