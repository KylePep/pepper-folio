import { useEffect, useRef, useState } from "react";
import { Map as MapLibreMap } from "maplibre-gl";
import { CENTER_POINT, FOCUS_POINT, MOBILE_QUERY, START_SLUG, START_ZOOM } from "./config";
import { loadProjects } from "./data";
import { attachProjectInteractions } from "./interactions";
import { loadMapLibre } from "./maplibre";
import { buildStyle } from "./style/buildStyle";
import type { Project } from "./types";
import { registerMarkerIcons } from "./markerIcons";

/** Creates the map inside the returned ref and tracks selection + load errors. */
export function useWorldMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [previewing, setPreviewing] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mapInstance, setMapInstance] = useState<MapLibreMap | null>(null);

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;

    async function init() {
      const { Map: MapLibre, NavigationControl } = await loadMapLibre();
      const { collection, bySlug } = await loadProjects();
      if (cancelled || !containerRef.current) return;

      const start = bySlug.get(START_SLUG);

      map = new MapLibre({
        container: containerRef.current,
        style: buildStyle(collection),
        center: start?.coordinates ?? [0, 0],
        zoom: START_ZOOM,
      });
      registerMarkerIcons(map);
      mapRef.current = map;
      setMapInstance(map);
      map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");

      map.on("click", (e) => console.log([e.lngLat.lng, e.lngLat.lat]));

      attachProjectInteractions(map, {
        bySlug,
        onPreview: (project) => {
          const next = project.slug === START_SLUG ? null : project;
          setPreviewing(next);
          setSelected((current) => (current && next ? next : current));
        }
      });
    }

    init().catch((err: unknown) => {
      console.error(err);
      if (!cancelled) setError(err instanceof Error ? err.message : String(err));
    });

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
      setMapInstance(null);
    };
  }, []);

/** Moves the map's center to (x, y) as fractions of the screen, optionally flying to a project. */
function focusAt({ x, y }: { x: number; y: number }, project?: Project) {
  const map = mapRef.current;
  if (!map) return;
  const { clientWidth: w, clientHeight: h } = map.getContainer();
  map.easeTo({
    ...(project && { center: project.coordinates }),
    padding: {
      left: Math.max(0, (2 * x - 1) * w),
      right: Math.max(0, (1 - 2 * x) * w),
      top: Math.max(0, (2 * y - 1) * h),
      bottom: Math.max(0, (1 - 2 * y) * h),
    },
    duration: 800,
  });
}

function focusPointForScreen() {
  return window.matchMedia(MOBILE_QUERY).matches ? FOCUS_POINT.mobile : FOCUS_POINT.desktop;
}

  return {
    map: mapInstance,
    containerRef,
    previewing,
    selected,
    select: (project: Project) => {
      setSelected(project);
      focusAt(focusPointForScreen(), project);
    },
    clearPreviewing: () => setPreviewing(null),
    clearSelected: () => {
      setSelected(null);
      focusAt(CENTER_POINT);
    },
    error,
  };
}
