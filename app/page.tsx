"use client"

import { useState } from "react";
import DraggableCart from "@/components/DraggableCart";
import PixelParticles from "@/components/PixelParticles";
import { useShare } from "@/components/useShare";
import { navLink } from "@/components/navLinks";
import { CONTACT } from "@/lib/contact";

// Carts on the landing page, left to right. The middle one sits highest, so the row reads as an arc.
const CARTS = [
  { link: navLink("/about"), arc: "mt-8 lg:mt-14" },
  { link: navLink("/projects"), arc: "mt-0" },
  { link: navLink("/skills"), arc: "mt-8 lg:mt-14" },
];

const socialClass =
  "flex items-center gap-2 text-[#ffec27]/80 transition hover:text-[#ffec27] focus-visible:text-[#ffec27] focus-visible:outline-none";

export default function Landing() {
  const [hasDragged, setHasDragged] = useState(false);
  const { share, status } = useShare();

  const trackSpotlight = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  return (
    <div className="relative isolate overflow-hidden h-full w-full">
      <PixelParticles className="absolute inset-0 -z-10 w-full h-full" />

      <nav aria-label="Social links" className="absolute top-0 inset-x-0 flex justify-end items-center gap-5 md:gap-6 p-4 text-xl md:text-2xl">
        <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className={socialClass}>
          <span className="hn hn-github" aria-hidden />
        </a>
        <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className={socialClass}>
          <span className="hn hn-linkedin" aria-hidden />
        </a>
        <a href={CONTACT.email} aria-label="Email" title="Email" className={socialClass}>
          <span className="hn hn-envelope" aria-hidden />
        </a>
        <button type="button" onClick={share} aria-label="Share" title="Share" className={`${socialClass} relative`}>
          <span className="hn hn-share" aria-hidden />
          <span
            aria-live="polite"
            className="absolute top-full right-1/2 translate-x-1/2 mt-1 whitespace-nowrap font-pixel-mono text-[10px]"
          >
            {status === "copied" ? "Copied!" : status === "failed" ? "Couldn't share" : ""}
          </span>
        </button>
        <a href={CONTACT.resume} target="_blank" rel="noopener" className={`${socialClass} font-pixel-mono text-xs md:text-sm`}>
          Resume
        </a>
      </nav>

      <section className="flex flex-col h-full w-full justify-center items-center">

        <h1 className="icon-wrap relative w-4/5 md:w-1/3" onPointerMove={trackSpotlight}>
          <img src="/sword-icon.png" alt="" className="icon sword w-full [image-rendering:pixelated]" />
          <img src="/name-icon.png" alt="Kyle Peppersack" className="icon name absolute w-full top-0 [image-rendering:pixelated]" />
        </h1>

        <h2 className="md:text-xl mt-4 text-center text-[#ffec27]">
          Full-stack Engineer
        </h2>

        <div className="flex flex-col justify-center items-center gap-6 h-1/2 w-full">
          <div className="flex items-start gap-3 lg:gap-8">
            {CARTS.map(({ link, arc }, i) => (
              <div key={link.href} className={arc}>
                <DraggableCart link={link} floatDelayMs={i * -1600} onGrab={() => setHasDragged(true)} />
              </div>
            ))}
          </div>

          <p
            aria-hidden="true"
            className={`text-xs md:text-sm text-[#ffec27]/80 transition-opacity duration-500 ${hasDragged ? "opacity-0" : "opacity-100 animate-pulse"}`}
          >
            drag a cartridge into the console ↓
          </p>
        </div>
      </section>
    </div>
  );
}
