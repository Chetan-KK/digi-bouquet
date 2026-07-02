"use client";

import { useState } from "react";

export default function CopyShareButtons({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  const url =
    typeof window !== "undefined"
      ? `${window.location.origin}/bouquet/${id}`
      : `/bouquet/${id}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "I made you a bouquet! 💐",
          text: "Open this to see the flowers I picked for you!",
          url,
        });
      } catch {
        // user cancelled
      }
    } else {
      handleCopy();
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        id="copy-link-btn"
        type="button"
        onClick={handleCopy}
        className="text-xs md:text-sm uppercase bg-black text-white px-5 py-2.5 transition-all duration-150 hover:opacity-80 hover:scale-[1.02] active:scale-[0.98]"
      >
        {copied ? "Copied! ✓" : "Copy link"}
      </button>
      <button
        id="share-btn"
        type="button"
        onClick={handleShare}
        className="text-xs md:text-sm uppercase border border-black text-black px-5 py-2.5 bg-transparent hover:bg-black hover:text-white transition-colors"
      >
        Share
      </button>
    </div>
  );
}
