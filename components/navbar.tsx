"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLink = {
  href: string;
  label: string;
}

const links: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/playing", label: "Playing" },
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" }
]

export default function Navbar() {
  const pathName = usePathname();

  return (
    <aside className="z-10 w-full h-24 shrink-0 flex gap-8 justify-center absolute bottom-0 bg-linear-to-b from-transparent to-red-black">
      <nav className="flex gap-2 font-pixel-mono">
        {links.map((link) => {
          const active = pathName === link.href;
          const activeLink = links.find((link) => link.href == pathName)
          if (active) {
            return (
              <div key={link.href} className="px-3 py-6 w-48 rounded-t-xl text-white/30 text-center bg-slate-950">{link.label}</div>
            );
          }
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`
                px-3 py-6  rounded-t-xl text-center 
                ${active ? "bg-foreground text-background" : "hover:bg-slate-500"} 
                ${link?.label == "Playing" ? "-mt-8 text-slate-900 pointer-events-none bg-slate-500 w-64 text-2xl" : "text-slate-950 bg-slate-600 w-48"}
                `}
            >
              {link.label == "Playing" ? activeLink?.label : link.label}
            </Link>
          )
        })}
      </nav>
    </aside >
  )
}