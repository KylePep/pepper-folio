"use client";

import { usePathname } from "next/navigation";
import NavCart from "./NavCart";
import NavConsole from "./NavConsole";
import type { NavLink } from "./navTypes";
import { useState } from "react";

const CONSOLE_SLOT = "/playing";

const links: NavLink[] = [
  { href: "/about", label: "Adventure" },
  { href: "/projects", label: "Projects" },
  { href: CONSOLE_SLOT, label: "Playing" },
  { href: "/skills", label: "Skills" },
  { href: "/more", label: "Expansion Pack" },
];

export default function Navbar() {
  const pathName = usePathname();

  const [currentPath, setCurrentPath] = useState(pathName);
  const [returningHref, setReturnHref] = useState<string | null>(null);

  if (pathName !== currentPath) {
    setReturnHref(currentPath);
    setCurrentPath(pathName);
  }

  const insertedLink = links.find(
    (link) => link.href === pathName && link.href !== CONSOLE_SLOT
  );

  // Shared by desktop and mobile: an empty spot for the current page, otherwise a cart
  const renderShelfSlot = (link: (typeof links)[number]) => {
    if (link.href === pathName) {
      return (
        <div
          key={link.href}
          aria-hidden="true"
          className="w-24 lg:w-48 rounded-t-xl border-2 border-dashed border-slate-900"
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
  };

  // Split the links around the console: left = Home/About, right = Projects/Skills
  const consoleIndex = links.findIndex((link) => link.href === CONSOLE_SLOT);
  const leftLinks = links.slice(0, consoleIndex);
  const rightLinks = links.slice(consoleIndex + 1);

  return (
    <aside className="z-10 w-full h-auto lg:h-24 shrink-0 flex gap-8 justify-center absolute bottom-0">
      {/* Desktop: one row */}
      <nav className="hidden lg:flex items-end gap-2 font-pixel-mono">
        {links.map((link) =>
          link.href === CONSOLE_SLOT ? (
            <NavConsole key={link.href} link={insertedLink} />
          ) : (
            renderShelfSlot(link)
          )
        )}
      </nav>

      {/* Mobile: two stacks with the console between them */}
      <nav className="flex lg:hidden items-end gap-2 font-pixel-mono">
        <div className="flex flex-col">{leftLinks.map(renderShelfSlot)}</div>
        <NavConsole link={insertedLink} />
        <div className="flex flex-col">{rightLinks.map(renderShelfSlot)}</div>
      </nav>
    </aside>
  );
}