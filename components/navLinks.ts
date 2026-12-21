import type { NavLink } from "./navTypes";

/** Placeholder href for the console's spot in the nav row. It is not a real route. */
export const CONSOLE_SLOT = "/playing";

/** Every cartridge in the nav, in shelf order. The landing page picks its carts from here too. */
export const NAV_LINKS: NavLink[] = [
  { href: "/about", label: "About", subLabel: "Adventure", bgImage: "/forestBackground.png", accentColor: "#ff9d00" },
  { href: "/projects", label: "Works", subLabel: "Projects", bgImage: "/alien_hexagon.png", accentColor: "#9af12f" },
  { href: CONSOLE_SLOT, label: "Playing", subLabel: "playing", bgImage: "/alien_hexagon.png", accentColor: "#c9822f" },
  { href: "/skills", label: "Skills", subLabel: "Summon", bgImage: "/wood_texture.jpg", accentColor: "#65d3ff" },
  { href: "/more", label: "More", subLabel: "Expansion Pack", bgImage: "/grass_block.png", accentColor: "#ff5c3c" },
];

export const navLink = (href: string): NavLink => {
  const link = NAV_LINKS.find((l) => l.href === href);
  if (!link) throw new Error(`No nav link for ${href}`);
  return link;
};
