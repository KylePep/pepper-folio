export type NavLink = {
  href: string;
  label: string;
  subLabel: string;
  bgImage: string;
  accentColor: string;
  /** Cart title font and size: each cart has its own font, like a game logo. Must fit the label at both cart sizes. */
  titleClass: string;
}

export type CartPlacement = "shelf" | "console" | "floating";