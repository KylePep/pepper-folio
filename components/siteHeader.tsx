"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteHeader() {
  const pathName = usePathname();

  if (pathName == "/") return;
  return (
    <div className="absolute w-full flex flex-col lg:flex-row justify-between p-4 z-10">

      <Link
        href={"/"}
      >
        <h1 className="">
          Kyle
        </h1>
      </Link>
      <div className="flex gap-16">
        <p className="font-pixel-mono">Score: xx</p>
        <a href="" className="p-0 m-0 font-pixel-mono">Contact</a>
      </div>
    </div>
  )
}