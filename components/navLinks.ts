import type { NavLink } from "./navTypes";

/** Placeholder href for the console's spot in the nav row. It is not a real route. */
export const CONSOLE_SLOT = "/playing";

/** Every cartridge in the nav, in shelf order. The landing page picks its carts from here too. */
export const NAV_LINKS: NavLink[] = [
  { href: "/about", label: "About", subLabel: "Adventure", bgImage: "/carts/about.svg", accentColor: "#ff9d00",
    titleClass: "font-(family-name:--font-cart-about) font-black text-[11px] lg:text-xl" },
  { href: "/projects", label: "Works", subLabel: "Projects", bgImage: "/carts/works.svg", accentColor: "#9af12f",
    titleClass: "font-(family-name:--font-cart-works) text-[11px] lg:text-xl" },
  { href: CONSOLE_SLOT, label: "Playing", subLabel: "playing", bgImage: "/alien_hexagon.png", accentColor: "#c9822f", titleClass: "" },
  { href: "/skills", label: "Skills", subLabel: "Summon", bgImage: "/carts/skills.svg", accentColor: "#65d3ff",
    titleClass: "font-(family-name:--font-cart-skills) text-[15px] lg:text-[28px]" },
  { href: "/more", label: "More", subLabel: "Expansion Pack", bgImage: "/carts/more.svg", accentColor: "#ff5c3c",
    titleClass: "font-(family-name:--font-cart-more) text-sm lg:text-[26px]" },
];

export const navLink = (href: string): NavLink => {
  const link = NAV_LINKS.find((l) => l.href === href);
  if (!link) throw new Error(`No nav link for ${href}`);
  return link;
};
