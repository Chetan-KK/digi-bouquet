import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col justify-center items-center p-4 min-h-screen font-mono uppercase">
      <div className="p-16 mx-auto max-w-3xl text-center">
        {/* Peony icon */}
        <picture>
          <source
            srcSet="https://assets.pauwee.com/color/flowers/peony.webp"
            type="image/webp"
          />
          <img
            src="https://assets.pauwee.com/color/flowers/peony.webp"
            alt="peony flower"
            width={100}
            height={100}
            className="object-cover mx-auto mb-6"
            style={{ height: "auto" }}
            loading="eager"
          />
        </picture>

        {/* Logo */}
        <Image
          src="https://assets.pauwee.com/other/digibouquet.png"
          alt="digibouquet"
          width={600}
          height={400}
          className="object-cover mx-auto"
          style={{ height: "auto" }}
          priority
        />

        {/* Tagline */}
        <p className="my-6 text-sm md:mb-6 md:-mt-6">
          beautiful flowers <br /> delivered digitally
        </p>

        {/* Buttons */}
        <div className="flex flex-col justify-center items-center">
          <Link
            id="build-color-btn"
            className="text-sm px-8 py-4 bg-[#000000] text-[#F5F5DC] hover:bg-[#0A0000]/90 m-2"
            href="/bouquet?mode=color"
          >
            BUILD A BOUQUET
          </Link>
          <Link
            id="build-mono-btn"
            className="text-sm px-8 py-4 border border-black text-[#000000] hover:bg-[#F5F5AC]/90 m-2"
            href="/bouquet?mode=mono"
          >
            BUILD IT IN BLACK AND WHITE
          </Link>
          <Link
            id="view-garden-btn"
            className="text-sm px-8 py-4 underline text-[#000000] m-2"
            href="/garden"
          >
            VIEW GARDEN
          </Link>
        </div>

        {/* Made by */}
        <p className="mt-10 text-sm text-gray-500">
          made by{" "}
          <a
            className="mt-2 text-sm text-gray-500 underline"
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
