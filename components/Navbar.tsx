"use client";

import { usePathname } from "next/navigation";
import NavCart from "./NavCart";
import NavConsole from "./NavConsole";
import type { NavLink } from "./navTypes";
import { useEffect, useRef, useState, type MouseEvent } from "react";

const CONSOLE_SLOT = "/playing";
const HOLD_MS = 1500; // minimum time the navbar stays up after load / route change


const links: NavLink[] = [
  { href: "/about", label: "About", subLabel: "Adventure", bgImage: "/forestBackground.png", accentColor: "#ff9d00" },
  { href: "/projects", label: "Works", subLabel: "Projects", bgImage: "/alien_hexagon.png", accentColor: "#9af12f" },
  { href: CONSOLE_SLOT, label: "Playing", subLabel: "playing", bgImage: "/alien_hexagon.png", accentColor: "#c9822f" },
  { href: "/skills", label: "Skills", subLabel: "Summon", bgImage: "/wood_texture.jpg", accentColor: "#65d3ff" },
  { href: "/more", label: "More", subLabel: "Expansion Pack", bgImage: "/grass_block.png", accentColor: "#ff5c3c" },
];

export default function Navbar() {
  const pathName = usePathname();
  const asideRef = useRef<HTMLElement>(null);
  const isHome = pathName === "/";

  const [currentPath, setCurrentPath] = useState(pathName);
  const [returningHref, setReturnHref] = useState<string | null>(null);
  // Up is the natural position: start up, and go back up on every route change
  const [raised, setRaised] = useState(true);

  if (pathName !== currentPath) {
    setReturnHref(currentPath);
    setCurrentPath(pathName);
    setRaised(true);
  }

  // Clicking a link to another page raises the navbar immediately,
  // so it's already up while the next page loads
  const handleClick = (e: MouseEvent<HTMLElement>) => {
    const anchor = (e.target as HTMLElement).closest("a");
    if (!anchor) return;
    if (new URL(anchor.href).pathname !== pathName) setRaised(true);
  };

  // On mount and after each route change: wait for the hold time AND for the
  // one-shot animations to finish (whichever is later), then slide down
  useEffect(() => {
    const aside = asideRef.current;
    if (!aside) return;
    let cancelled = false;

    const oneShot = aside
      .getAnimations({ subtree: true })
      .filter(
        (a) =>
          a instanceof CSSAnimation && // ignore the navbar's own slide transition
          a.effect?.getComputedTiming().iterations !== Infinity // ignore cart-float etc.
      );

    const hold = new Promise((resolve) => setTimeout(resolve, HOLD_MS));

    Promise.allSettled(oneShot.map((a) => a.finished))
      .then(() => new Promise((r) => setTimeout(r, HOLD_MS)))
      .then(() => { if (!cancelled) setRaised(false); });

    return () => {
      cancelled = true;
    };
  }, [pathName]);

  const insertedLink = links.find(
    (link) => link.href === pathName && link.href !== CONSOLE_SLOT
  );

  const renderShelfSlot = (link: (typeof links)[number]) => {
    if (link.href === pathName) {
      return (
        <div
          key={link.href}
          aria-hidden="true"
          className="w-24 lg:w-48 rounded-t-xl border-2 border-dashed border-slate-900/50"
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

  const consoleIndex = links.findIndex((link) => link.href === CONSOLE_SLOT);
  const leftLinks = links.slice(0, consoleIndex);
  const rightLinks = links.slice(consoleIndex + 1);

  return (
    <aside
      ref={asideRef}
      onClick={handleClick}
      className={`z-10 w-full h-auto lg:h-24 shrink-0 flex gap-8 justify-center absolute bottom-0 lg:duration-300 ${raised || isHome ? "" : "lg:translate-y-10 lg:hover:translate-y-0"
        }`}
    >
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
