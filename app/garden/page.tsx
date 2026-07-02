import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import dbConnect from "@/lib/mongodb";
import Bouquet from "@/models/Bouquet";

export const metadata: Metadata = {
  title: "The Garden — digibouquet",
  description:
    "Browse digital flower bouquets created by people around the world.",
};

// Revalidate every 60s
export const revalidate = 60;

const FLOWER_SIZES: Record<string, number> = {
  rose: 120,
  daisy: 80,
  sunflower: 160,
  lily: 160,
  peony: 120,
  anemone: 120,
  orchid: 120,
  tulip: 120,
  lavender: 120,
  hibiscus: 120,
};

function seededRandom(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

interface BouquetFlower {
  name: string;
  count: number;
}

function MiniPreview({
  flowers,
  mode,
  seedBase,
}: {
  flowers: BouquetFlower[];
  mode: string;
  seedBase: number;
}) {
  const folder = mode === "mono" ? "mono" : "color";
  const entries: { name: string; size: number; rotate: number; order: number }[] = [];
  let seedOffset = seedBase;
  let orderIndex = 0;

  for (const { name, count } of flowers) {
    for (let i = 0; i < count; i++) {
      const rotate = (seededRandom(seedOffset++) - 0.5) * 10;
      entries.push({
        name,
        size: Math.round((FLOWER_SIZES[name] ?? 120) * 0.45),
        rotate,
        order: orderIndex++,
      });
    }
  }

  return (
    <div className="flex flex-col bg-[#F5F5DC] rounded-full mb-4">
      <div className="flex relative justify-center items-center py-2 my-2">
        <div className="relative w-[180px] min-h-[160px]">
          <img
            src="https://assets.pauwee.com/color/bush/bush-1.png"
            alt="bush"
            width={300}
            height={250}
            className="absolute top-1/2 left-1/2 z-0 transform -translate-x-1/2 -translate-y-1/2 w-full"
          />
          <div className="flex flex-wrap reverse w-[120px] justify-center items-center -space-x-2 -space-y-8 relative m-auto">
            {entries.map((fe, i) => (
              <div
                key={i}
                className="flex relative justify-center items-center pt-2"
                style={{ order: fe.order }}
              >
                <img
                  src={`https://assets.pauwee.com/${folder}/flowers/${fe.name}.webp`}
                  alt={fe.name}
                  width={fe.size}
                  height={fe.size}
                  className="relative z-10"
                  style={{ transform: `rotate(${fe.rotate}deg)` }}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
          <img
            src="https://assets.pauwee.com/color/bush/bush-1-top.png"
            alt="bush top"
            width={300}
            height={250}
            className="absolute top-1/2 left-1/2 z-10 transform -translate-x-1/2 -translate-y-1/2 w-full"
          />
        </div>
      </div>
    </div>
  );
}

export default async function GardenPage() {
  let bouquets: Awaited<ReturnType<typeof Bouquet.find>> = [];
  try {
    await dbConnect();
    bouquets = await Bouquet.find({}).sort({ createdAt: -1 }).limit(50).lean();
  } catch (err) {
    console.error("Garden: DB connection error", err);
  }

  return (
    <div className="min-h-screen bg-[#F9F9EE] p-6 pb-24 font-mono uppercase">
      {/* Header */}
      <div className="text-center mb-12">
        <Link href="/">
          <Image
            src="https://assets.pauwee.com/other/digibouquet.png"
            alt="digibouquet"
            width={200}
            height={80}
            className="object-cover mx-auto my-8"
            priority
          />
        </Link>
        <h1 className="text-sm">🌸 The Garden</h1>
        <p className="text-xs text-gray-500 mt-2 normal-case">
          Bouquets sent by people around the world
        </p>
      </div>

      {bouquets.length === 0 ? (
        <div className="text-center text-sm text-gray-500 normal-case mt-20">
          <p>No bouquets yet — be the first to send one! 💐</p>
          <Link
            href="/bouquet?mode=color"
            className="mt-4 inline-block underline"
          >
            Build a bouquet
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {bouquets.map((b, idx) => (
            <Link
              key={b.id}
              href={`/bouquet/${b.id}`}
              className="text-center hover:scale-105 transition-transform duration-150"
            >
              <MiniPreview
                flowers={b.flowers}
                mode={b.mode}
                seedBase={idx * 100}
              />
              <p className="text-xs text-gray-700 truncate">
                For {b.recipient}
              </p>
              <p className="text-xs text-gray-400 truncate">
                from {b.sender}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="text-center mt-16">
        <Link
          href="/bouquet?mode=color"
          id="garden-build-btn"
          className="text-sm px-8 py-4 bg-black text-[#F5F5DC] hover:bg-black/80 transition-colors"
        >
          Build your own bouquet
        </Link>
        <p className="mt-8 text-sm text-gray-500">
          made by{" "}
          <a
            className="underline"
            href="https://github.com/chetan-kk"
            target="_blank"
            rel="noopener noreferrer"
          >
            @chetan-kk
          </a>
        </p>
      </div>
    </div>
  );
}
