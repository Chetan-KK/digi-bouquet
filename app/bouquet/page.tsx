"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

// ─── Flower catalogue ────────────────────────────────────────────────────────

const COLOR_FLOWERS = [
  { name: "rose", label: "Rose", size: 120 },
  { name: "daisy", label: "Daisy", size: 80 },
  { name: "sunflower", label: "Sunflower", size: 160 },
  { name: "lily", label: "Lily", size: 160 },
  { name: "peony", label: "Peony", size: 120 },
  { name: "anemone", label: "Anemone", size: 120 },
  { name: "orchid", label: "Orchid", size: 120 },
  { name: "tulip", label: "Tulip", size: 120 },
  { name: "lavender", label: "Lavender", size: 120 },
  { name: "hibiscus", label: "Hibiscus", size: 120 },
];

const MONO_FLOWERS = COLOR_FLOWERS.map((f) => ({
  ...f,
  mono: true,
}));

function getFlowerSrc(name: string, mode: string) {
  const folder = mode === "mono" ? "mono" : "color";
  return `https://assets.pauwee.com/${folder}/flowers/${name}.webp`;
}

function getBushSrc(which: "base" | "top", _mode: string) {
  // mono bush not confirmed, fallback to color
  return `https://assets.pauwee.com/color/bush/bush-1${which === "top" ? "-top" : ""}.png`;
}

// ─── Bouquet Preview ─────────────────────────────────────────────────────────

type FlowerEntry = { name: string; size: number; rotate: number; order: number };

function BouquetPreview({
  flowerEntries,
  mode,
}: {
  flowerEntries: FlowerEntry[];
  mode: string;
}) {
  return (
    <div className="flex flex-col max-w-lg mx-auto bg-[#F5F5DC] rounded-full">
      <div className="flex relative justify-center items-center py-4 my-4">
        <div className="relative w-[320px] min-h-[280px] sm:w-[500px] sm:min-h-[410px]">
          {/* Bush background */}
          <img
            src={getBushSrc("base", mode)}
            alt="bush background"
            width={600}
            height={500}
            className="absolute top-1/2 left-1/2 z-0 transform -translate-x-1/2 -translate-y-1/2 w-full"
            loading="eager"
          />

          {/* Flowers */}
          <div className="flex flex-wrap reverse w-[180px] sm:w-[300px] justify-center items-center -space-x-4 -space-y-20 relative m-auto">
            {flowerEntries.map((fe, i) => (
              <div
                key={i}
                className="flex relative justify-center items-center pt-4"
                style={{ order: fe.order }}
              >
                <picture>
                  <source
                    srcSet={getFlowerSrc(fe.name, mode)}
                    type="image/webp"
                  />
                  <img
                    src={getFlowerSrc(fe.name, mode)}
                    alt={fe.name}
                    width={fe.size}
                    height={fe.size}
                    className="relative z-10 transition-transform hover:scale-105"
                    style={{ transform: `rotate(${fe.rotate}deg)` }}
                    loading="lazy"
                  />
                </picture>
              </div>
            ))}
          </div>

          {/* Bush top overlay */}
          <div>
            <img
              src={getBushSrc("top", mode)}
              alt="bush top"
              width={600}
              height={500}
              className="absolute top-1/2 left-1/2 z-10 transform -translate-x-1/2 -translate-y-1/2 w-full"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Builder ─────────────────────────────────────────────────────────────

function BouquetBuilderInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "mono" ? "mono" : "color";

  const flowers = mode === "mono" ? MONO_FLOWERS : COLOR_FLOWERS;

  // { [name]: count }
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Build entries array for preview (each item = one flower instance)
  const flowerEntries: FlowerEntry[] = [];
  let orderIndex = 0;
  for (const [name, count] of Object.entries(selected)) {
    const flower = flowers.find((f) => f.name === name);
    if (!flower) continue;
    for (let i = 0; i < count; i++) {
      const rotate = (Math.random() - 0.5) * 10;
      flowerEntries.push({
        name,
        size: flower.size,
        rotate,
        order: orderIndex++,
      });
    }
  }

  const totalFlowers = Object.values(selected).reduce((a, b) => a + b, 0);

  function toggleFlower(name: string) {
    setSelected((prev) => {
      const current = prev[name] ?? 0;
      if (current === 0) {
        return { ...prev, [name]: 1 };
      } else if (current < 3) {
        return { ...prev, [name]: current + 1 };
      } else {
        const next = { ...prev };
        delete next[name];
        return next;
      }
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (totalFlowers === 0) {
      setError("Please pick at least one flower!");
      return;
    }
    if (!recipient.trim() || !sender.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setSubmitting(true);

    const flowersPayload = Object.entries(selected)
      .filter(([, count]) => count > 0)
      .map(([name, count]) => ({ name, count }));

    try {
      const res = await fetch("/api/bouquet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: recipient.trim(),
          sender: sender.trim(),
          message: message.trim(),
          flowers: flowersPayload,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create bouquet");
      router.push(`/bouquet/${data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F9F9EE] p-4 pb-24 font-mono uppercase">
      {/* Header */}
      <div className="text-center mb-8">
        <Link href="/">
          <Image
            src="https://assets.pauwee.com/other/digibouquet.png"
            alt="digibouquet"
            width={200}
            height={80}
            className="object-cover mx-auto my-8"
            style={{ height: "auto" }}
            priority
          />
        </Link>
        <h1 className="text-sm uppercase">
          {mode === "mono" ? "Build a B&W Bouquet" : "Build a Bouquet"}
        </h1>
      </div>

      <div className="max-w-2xl mx-auto space-y-10">
        {/* Preview */}
        {totalFlowers > 0 ? (
          <BouquetPreview flowerEntries={flowerEntries} mode={mode} />
        ) : (
          <div className="flex flex-col max-w-lg mx-auto bg-[#F5F5DC] rounded-full min-h-[200px] items-center justify-center">
            <p className="text-sm text-center px-8 text-gray-500 normal-case">
              Pick flowers below to see your bouquet ↓
            </p>
          </div>
        )}

        {/* Flower picker */}
        <div>
          <p className="text-xs text-gray-500 mb-3 text-center">
            TAP A FLOWER TO ADD (TAP AGAIN FOR MORE, MAX 3 PER FLOWER)
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {flowers.map((flower) => {
              const count = selected[flower.name] ?? 0;
              return (
                <button
                  key={flower.name}
                  id={`flower-${flower.name}`}
                  type="button"
                  onClick={() => toggleFlower(flower.name)}
                  className={`flex flex-col items-center gap-1 p-2 border transition-all duration-150 ${
                    count > 0
                      ? "border-black bg-white scale-105"
                      : "border-transparent hover:border-black/30"
                  }`}
                >
                  <picture>
                    <source
                      srcSet={getFlowerSrc(flower.name, mode)}
                      type="image/webp"
                    />
                    <img
                      src={getFlowerSrc(flower.name, mode)}
                      alt={flower.label}
                      width={60}
                      height={60}
                      className="object-contain"
                    />
                  </picture>
                  <span className="text-xs">{flower.label}</span>
                  {count > 0 && (
                    <span className="text-xs font-bold">×{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Letter form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white border-[1.5px] border-black p-8 -rotate-1 transition-all duration-300 hover:rotate-0">
            <div className="space-y-4 normal-case">
              {/* To */}
              <div className="flex flex-row gap-2 items-center">
                <label htmlFor="recipient" className="text-sm shrink-0 uppercase">
                  Dear
                </label>
                <input
                  id="recipient"
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="their name..."
                  maxLength={50}
                  className="bg-transparent border-none border-b border-gray-300 focus:outline-none focus:ring-0 text-sm flex-1 placeholder:text-gray-400"
                  required
                />
              </div>

              {/* Message */}
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message here..."
                rows={6}
                maxLength={1000}
                className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm resize-none placeholder:text-gray-400"
                required
              />

              {/* From */}
              <div className="flex flex-col gap-2 items-end">
                <span className="text-sm">Sincerely,</span>
                <input
                  id="sender"
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="your name..."
                  maxLength={50}
                  className="bg-transparent border-none border-b border-gray-300 focus:outline-none focus:ring-0 text-sm text-right placeholder:text-gray-400"
                  required
                />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-center text-sm text-red-600 normal-case">{error}</p>
          )}

          {/* Submit */}
          <div className="flex justify-center">
            <button
              id="send-bouquet-btn"
              type="submit"
              disabled={submitting}
              className="text-sm px-10 py-4 bg-black text-[#F5F5DC] hover:bg-black/80 disabled:opacity-50 transition-all duration-150 uppercase"
            >
              {submitting ? "Sending..." : "Send Bouquet 💐"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BouquetBuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9F9EE] flex items-center justify-center font-mono text-sm">
          Loading...
        </div>
      }
    >
      <BouquetBuilderInner />
    </Suspense>
  );
}
