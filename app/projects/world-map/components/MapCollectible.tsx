"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Map as MapLibreMap, Marker as MapMarker } from "maplibre-gl";
import Collectible from "@/components/collectibles/Collectible";
import type { CollectibleId } from "@/lib/collectiblesData";

interface MapCollectibleProps {
  map: MapLibreMap;
  id: CollectibleId;
  /** [longitude, latitude]: same order as your project coordinates */
  coordinates: [number, number];
  size?: number;
}

/** Pins a collectible to a spot on the map so it pans and zooms with it. */
export function MapCollectible({ map, id, coordinates, size = 40 }: MapCollectibleProps) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [lng, lat] = coordinates;

  useEffect(() => {
    let cancelled = false;
    let marker: MapMarker | null = null;

    const el = document.createElement("div");
    // Stop the click reaching the map, so it doesn't also count as a map click
    // (for example, closing an open project card).
    el.addEventListener("click", (e) => e.stopPropagation());

    import("maplibre-gl")
      .then(({ Marker }) => {
        if (cancelled) return;
        marker = new Marker({ element: el, anchor: "center" }).setLngLat([lng, lat]).addTo(map);
        setContainer(el);
      })
      .catch(console.error);

    return () => {
      cancelled = true;
      marker?.remove();
      setContainer(null);
    };
  }, [map, lng, lat]);

  return container ? createPortal(<Collectible id={id} size={size} />, container) : null;
}