"use client";

import { usePathname } from "next/navigation";
import NavCart from "./NavCart";
import NavConsole from "./NavConsole";
import type { NavLink } from "./navTypes";
import { useState } from "react";

const CONSOLE_SLOT = "/playing";

const links: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: CONSOLE_SLOT, label: "Playing" },
  { href: "/projects", label: "Projects" },
  { href: "/skills", label: "Skills" },
];

export default function Navbar() {
  const pathName = usePathname();

  const [currentPath, setCurrentPath] = useState(pathName);
  const [returningHref, setReturnHref] = useState<string | null>(null);

  if (pathName !== currentPath) {
    setReturnHref(currentPath);
    setCurrentPath(pathName);
  }

  // The cart for the current page goes in the console
  const insertedLink = links.find(
    (link) => link.href === pathName && link.href !== CONSOLE_SLOT
  );

  return (
    <aside className="z-10 w-full h-24 shrink-0 flex gap-8 justify-center absolute bottom-0 bg-linear-to-b from-transparent from-70% to-black/50">
      <nav className="flex items-end gap-2 font-pixel-mono">
        {links.map((link) => {
          // The placeholder spot becomes the console
          if (link.href === CONSOLE_SLOT) {
            return <NavConsole key={link.href} link={insertedLink} />;
          }

          // The current page's cart is in the console, so leave its spot empty
          if (link.href === pathName) {
            return (
              <div
                key={link.href}
                aria-hidden="true"
                className="w-48 rounded-t-xl border-2 border-dashed border-slate-900"
              />
            );
          }

          return (
            <NavCart
              key={link.href}
              link={link}
              placement="shelf"
              returning={link.href === returningHref}
            />
          );
        })}
      </nav>
    </aside>
  );
}