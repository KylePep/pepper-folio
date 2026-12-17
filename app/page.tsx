"use client"

import NavCart from "@/components/NavCart";
import PixelParticles from "@/components/PixelParticles";

export default function Landing() {
  const trackSpotlight = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="relative isolate overflow-hidden h-full w-full">
      <PixelParticles className="absolute inset-0 -z-10 w-full h-full" />

      <section className="flex flex-col h-full w-full justify-center items-center">

        <div className="icon-wrap relative w-4/5 md:w-1/3" onPointerMove={trackSpotlight}>
          <img src="/sword-icon.png" alt="" className="icon sword w-full bg-cover [image-rendering:pixelated]" />
          <img src="/name-icon.png" alt="" className="icon name absolute w-full top-0 [image-rendering:pixelated]" />
        </div>

        <h2 className="md:text-xl mt-4 text-center text-[#ffec27]">
          Kyle&apos;s web dev portfolio - I swear
        </h2>

        <div className="flex justify-center items-center h-1/2 w-full font-pixel-mono">
          <NavCart
            key={"/about"}
            link={{ href: "/about", label: "About", subLabel: "Adventure", bgImage: "/forestBackground.png", accentColor: "#ff9d00" }}
            placement="floating"
          />
        </div>
      </section>
    </div>
  );
}