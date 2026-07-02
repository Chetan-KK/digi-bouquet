import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import dbConnect from "@/lib/mongodb";
import Bouquet from "@/models/Bouquet";
import CopyShareButtons from "./CopyShareButtons";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    await dbConnect();
    const bouquet = await Bouquet.findOne({ id }).lean();
    if (!bouquet) return { title: "Bouquet not found — digibouquet" };
    return {
      title: `a bouquet from ${bouquet.sender} — digibouquet`,
      description: `${bouquet.sender} made a digital flower bouquet for ${bouquet.recipient} on digibouquet. Open the link to see your flowers!`,
      openGraph: {
        title: `a bouquet from ${bouquet.sender} — digibouquet`,
        description: `${bouquet.sender} made a digital flower bouquet for ${bouquet.recipient} on digibouquet.`,
        type: "website",
      },
    };
  } catch {
    return { title: "digibouquet" };
  }
}

// Give MongoDB time to connect on cold start
export const dynamic = "force-dynamic";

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

// Seeded pseudo-random for consistent SSR rotation values
function seededRandom(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

export default async function BouquetViewPage({ params }: Props) {
  const { id } = await params;

  await dbConnect();
  const bouquet = await Bouquet.findOne({ id }).lean();

  if (!bouquet) {
    notFound();
  }

  const mode = bouquet.mode ?? "color";
  const folder = mode === "mono" ? "mono" : "color";

  // Build flower entries with stable rotations
  const flowerEntries: { name: string; size: number; rotate: number; order: number }[] = [];
  let seedOffset = 0;
  let orderIndex = 0;

  for (const { name, count } of bouquet.flowers) {
    for (let i = 0; i < count; i++) {
      const rotate = (seededRandom(seedOffset++) - 0.5) * 10;
      flowerEntries.push({
        name,
        size: FLOWER_SIZES[name] ?? 120,
        rotate,
        order: orderIndex++,
      });
    }
  }

  return (
    <div className="min-h-screen text-center p-6 pb-24 bg-[#F9F9EE] font-mono uppercase">
      <div className="animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-150 [animation-fill-mode:both]">
        {/* Logo */}
        <Link href="/">
          <Image
            src="https://assets.pauwee.com/other/digibouquet.png"
            alt="digibouquet"
            width={200}
            height={80}
            className="object-cover mx-auto my-10"
            style={{ height: "auto" }}
            priority
          />
        </Link>

        <h2 className="text-lg mb-14">Hi, I made this bouquet for you!</h2>

        {/* Bouquet display */}
        <div className="text-center">
          <div className="flex flex-col max-w-lg mx-auto bg-[#F5F5DC] rounded-full">
            <div className="flex relative justify-center items-center py-4 my-4">
              <div className="relative w-[320px] min-h-[280px] sm:w-[500px] sm:min-h-[410px]">
                {/* Bush base */}
                <img
                  src="https://assets.pauwee.com/color/bush/bush-1.png"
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
                          srcSet={`https://assets.pauwee.com/${folder}/flowers/${fe.name}.webp`}
                          type="image/webp"
                        />
                        <img
                          src={`https://assets.pauwee.com/${folder}/flowers/${fe.name}.webp`}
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
                    src="https://assets.pauwee.com/color/bush/bush-1-top.png"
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

          {/* Letter card */}
          <div className="mx-auto max-w-sm text-sm text-center">
            <div>
              <div className="bg-white border-[1.5px] border-black p-8 mx-auto -translate-y-[50px] -rotate-2 hover:rotate-0 transition-all duration-300">
                <div className="space-y-4 normal-case">
                  {/* To */}
                  <div className="flex flex-row gap-2 items-start justify-start">
                    <p>
                      Dear{" "}
                      <span className="font-semibold">{bouquet.recipient}</span>
                    </p>
                  </div>

                  {/* Message */}
                  <div className="text-left">
                    <p className="whitespace-pre-wrap">{bouquet.message}</p>
                  </div>

                  {/* From */}
                  <div className="flex flex-col gap-2 justify-end items-end">
                    <p>Sincerely,</p>
                    <p className="font-semibold">{bouquet.sender}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copy / Share buttons */}
        <div className="py-10 pt-4">
          <CopyShareButtons id={id} />
        </div>

        {/* Footer */}
        <p className="text-sm text-black">
          made with digibouquet, a tool by{" "}
          <a
            className="text-sm underline text-black"
            href="https://github.com/chetan-kk"
            target="_blank"
            rel="noopener noreferrer"
          >
            @chetan-kk
          </a>
        </p>
        <Link
          className="text-sm underline text-black mt-2 inline-block"
          href="/"
        >
          make a bouquet now!
        </Link>
      </div>
    </div>
  );
}
