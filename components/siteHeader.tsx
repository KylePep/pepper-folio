"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathName = usePathname();

  if (pathName === "/") return null;

  return (
    <header className="relative z-10 flex w-full shrink-0 flex-row items-center justify-between px-4 py-1">

      <Link
        href={"/"}
      >
        <h1 className="relative w-24 [image-rendering:pixelated]">
          <img src="/sword-icon-outline.png" alt="" className="inset-0" />
          <img src="/sword-icon.png" alt="" className="absolute top-0 left-0 inset-0 z-10 brightness-10" />
          <img src="/name-icon.png" alt="" className="absolute top-0 left-0 inset-0 z-20 brightness-200" />
        </h1>
      </Link>
      <div className="flex gap-4 md:gap-16">
        <p className="font-pixel-mono text-xs md:text-base">Score: xx</p>
        <a href="" className="p-0 m-0 font-pixel-mono text-xs md:text-base">Contact</a>
      </div>
    </header>
  )
}