"use client";

import { useState, type CSSProperties } from "react";
import { COLLECTIBLES, type CollectibleId } from "@/lib/collectiblesData";
import { useCollectibles } from "./CollectiblesContext";

interface CollectibleProps {
  id: CollectibleId;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Drop this anywhere on any page:
 *   <Collectible id="longSword" size={48} />
 *
 * Full color = still out there to find.
 * Grayscale  = already collected.
 */
export default function Collectible({ id, size = 48, className = "", style = {} }: CollectibleProps) {
  const { collect, isCollected, loaded } = useCollectibles();
  const [hovered, setHovered] = useState(false);
  const item = COLLECTIBLES[id];

  if (!loaded) return null; // avoids a flash of the wrong state on first load

  const collected = isCollected(id);

  return (
    <button
      type="button"
      onClick={() => collect(id)}
      disabled={collected}
      aria-label={collected ? `${item.name} (collected)` : `Collect ${item.name}`}
      title={collected ? `${item.name} — collected!` : item.name}
      className={className}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "none",
        border: "none",
        padding: 0,
        cursor: collected ? "default" : "pointer",
        filter: collected ? "grayscale(100%)" : "none",
        opacity: collected ? 0.6 : 1,
        transform: hovered && !collected ? "scale(1.15)" : "scale(1)",
        transition: "filter 0.4s ease, opacity 0.4s ease, transform 0.2s ease",
        ...style,
      }}
    >
      <img src={item.image} alt="" width={size} height={size} draggable={false} />
    </button>
  );
}