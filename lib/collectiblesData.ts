// Single source of truth for every collectible on the site.
// Add new items here and they automatically work everywhere.

export interface CollectibleItem {
  id: string;
  name: string;
  image: string;
}

export const COLLECTIBLES = {
  fourStarDragonBall: {
    id: "fourStarDragonBall",
    name: "4 Star Dragon Ball",
    image: "/collectibles/4StarDragonBall.png",
  },
  dogBiscuit: {
    id: "dogBiscuit",
    name: "Dog Biscuit",
    image: "/collectibles/DogBiscuit.png",
  },
  leather: {
    id: "leather",
    name: "Leather",
    image: "/collectibles/Leather.png",
  },
  longSword: {
    id: "longSword",
    name: "Long Sword",
    image: "/collectibles/LongSword.png",
  },
  pbjSandwich: {
    id: "pbjSandwich",
    name: "PBJ & Sandwich",
    image: "/collectibles/PBJSandwich.png",
  },
} as const satisfies Record<string, CollectibleItem>;

// "fourStarDragonBall" | "dogBiscuit" | "leather" | "longSword"
// Typos like <Collectible id="longsword" /> become compile errors.
export type CollectibleId = keyof typeof COLLECTIBLES;

export const ALL_COLLECTIBLE_IDS = Object.keys(COLLECTIBLES) as CollectibleId[];

export function isCollectibleId(value: unknown): value is CollectibleId {
  return typeof value === "string" && value in COLLECTIBLES;
}