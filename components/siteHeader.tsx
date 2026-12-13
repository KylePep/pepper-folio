"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathName = usePathname();

  if (pathName == "/") return;
  return (
    <div className="absolute w-full flex flex-row justify-between items-center p-4 z-10">

      <Link
        href={"/"}
      >
        <h1 className="">
          Kyle
        </h1>
      </Link>
      <div className="flex gap-4 md:gap-16">
        <p className="font-pixel-mono text-xs md:text-base">Score: xx</p>
        <a href="" className="p-0 m-0 font-pixel-mono text-xs md:text-base">Contact</a>
      </div>
    </div>
  )
}