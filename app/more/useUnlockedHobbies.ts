"use client";

import { useMemo } from "react";
import { useCollectibles } from "@/components/collectibles/CollectiblesContext";
import { HOBBIES, Hobby } from "./hobbies";

/** The hobbies the visitor is allowed to see: always-on ones plus anything they've collected. */
export function useUnlockedHobbies(): Hobby[] {
  const { collected } = useCollectibles();
  return useMemo(
    () => HOBBIES.filter((h) => !h.unlockedBy || collected.includes(h.unlockedBy)),
    [collected]
  );
}