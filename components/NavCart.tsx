"use client"

import Link from "next/link";
import type { NavLink, CartPlacement } from "./navTypes";
import { MouseEvent, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { takeCartHandoff } from "./cartHandoff";

type NavCartProps = {
  link: NavLink;
  placement: CartPlacement;
  returning?: boolean;
  /** Floating cart that has been pushed into the console: gets the console's slot shading */
  seated?: boolean;
};

const LIFT_MS = 300;

// NOTE: console's "-mt-8 lg:-mt-12" is mirrored by consoleLift() in DraggableCart. Keep them in sync.
const placementClasses: Record<CartPlacement, string> = {
  shelf: "text-slate-950 bg-slate-500 -mt-3 lg:mt-0 hover:mb-2 transition-all duration-300 ease-in-out",
  console: "-mt-8 lg:-mt-12 text-slate-900 bg-slate-500 pointer-events-none",
  floating: "cart-float text-slate-950 bg-slate-500",
};

export default function NavCart({ link, placement, returning = false, seated = false }: NavCartProps) {
  const router = useRouter();
  const [lifting, setLifting] = useState(false);
  const pathName = usePathname();
  // Skip the console drop-in if the home-page drag already put this cart in
  const [playInsert] = useState(
    () => placement === "console" && !takeCartHandoff(link.href)
  );

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    if (placement !== "shelf") return;
    // Let Ctrl/Cmd/Shift-click open a new tab like a normal link
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // Skip the animation if the user prefers reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    e.preventDefault();
    if (lifting) return;

    setLifting(true);
    setTimeout(() => router.push(link.href), LIFT_MS);
  }

  const shaded = placement === "console" || seated;

  return (
    <Link
      href={link.href}
      onClick={handleClick}
      aria-current={placement === "console" ? "page" : undefined}
      className={`h-12 lg:h-24 w-24 lg:w-48 px-2 lg:px-4 pt-1.5 lg:pt-3 cart-shape rounded-b text-center relative overflow-hidden border-x-2 border-slate-900/50
        ${placementClasses[placement]}
        ${playInsert ? "cart-insert" : ""}
        ${lifting ? "-translate-y-8" : ""}
        ${returning ? "cart-return" : ""}
        ${pathName == "/" && placement != "floating" ? "-bottom-64" : "bottom-0"} duration-300 ease-in-out transition-all
        `}
    >
      <div
        className="cart-image-frame">
        <img src={link.bgImage} alt="" />
      </div>
      <div className={`absolute flex justify-center top-4 lg:top-6 left-0 text-[10px] lg:text-base text-center w-24 lg:w-48  h-12 lg:h-24
        ${shaded ? "bg-linear-to-b from-transparent via-transparent via-65% to-black/50 to-70%" : ""}
        `}>
        <div
          style={{
            color: link.accentColor,
            borderColor: `color-mix(in srgb, ${link.accentColor} 40%, black)`,
            backgroundImage: `linear-gradient(35deg,
      color-mix(in srgb, ${link.accentColor} 50%, black),
      color-mix(in srgb, ${link.accentColor} 80%, black) 50%,
      color-mix(in srgb, ${link.accentColor} 60%, black))`,
          }}
          className={`cart-label-${link.label} border-1 md:border-2 rounded-xs md:rounded-lg px-0.5 md:px-3 py-0.5 md:py-1 w-min h-min`}
        >
          <span className="label">{link.label}</span>
          <span className="sub-label hidden md:block font-pixel-sans text-nowrap">{link.subLabel}</span>
        </div>
      </div>
    </Link>
  );
}