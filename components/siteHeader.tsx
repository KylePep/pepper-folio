"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { COLLECTIBLES, ALL_COLLECTIBLE_IDS } from "@/lib/collectiblesData";
import { useCollectibles } from "@/components/collectibles/CollectiblesContext";
import { ContactModal } from "@/components/ContactModal";
import { CONTACT } from "@/lib/contact";

const navText = "font-pixel-mono text-xs md:text-base";

export function SiteHeader() {
  const pathName = usePathname();
  const { collected, isCollected, total, loaded } = useCollectibles();

  if (pathName === "/") return null;

  return (
    <header className="relative z-10 flex w-full shrink-0 flex-row items-center justify-between px-4 py-1">
      <Link href="/">
        <h1 className="relative w-24 [image-rendering:pixelated]">
          <img src="/sword-icon-outline.png" alt="" className="inset-0" />
          <img src="/sword-icon.png" alt="" className="absolute top-0 left-0 inset-0 z-10 brightness-10" />
          <img src="/name-icon.png" alt="Kyle Peppersack" className="absolute top-0 left-0 inset-0 z-20 brightness-200" />
        </h1>
      </Link>

      <nav className="flex items-center gap-4 md:gap-16">
        {/* Loot tracker: lights up each item as it's found. Hidden until the
            collection loads so it doesn't flash 0/4. */}
        <Link
          href="/more"
          aria-label={`Loot: ${collected.length} of ${total} found`}
          title="Loot found. See what it unlocked"
          className={`${navText} flex items-center gap-2 ${loaded ? "" : "invisible"}`}
        >
          <span className="hidden gap-0.5 sm:flex" aria-hidden>
            {ALL_COLLECTIBLE_IDS.map((id) => (
              <img
                key={id}
                src={COLLECTIBLES[id].image}
                alt=""
                width={20}
                height={20}
                className={`h-4 w-4 md:h-5 md:w-5 [image-rendering:pixelated] transition duration-500 ${isCollected(id) ? "" : "brightness-0 opacity-30"
                  }`}
              />
            ))}
          </span>
          <span aria-hidden>
            Loot {collected.length}/{total}
          </span>
        </Link>

        {/* Desktop only. On smaller screens the resume lives in the Contact modal. */}
        <a href={CONTACT.resume} target="_blank" rel="noopener" className={`${navText} hidden lg:block`}>
          Resume
        </a>
        <ContactModal triggerClassName={`m-0 cursor-pointer p-0 ${navText}`} />
      </nav>
    </header>
  );
}