import { useEffect, useRef, useState } from "react";
import { Map as MapLibreMap } from "maplibre-gl";
import { START_SLUG, START_ZOOM } from "./config";
import { loadProjects } from "./data";
import { attachProjectInteractions } from "./interactions";
import { loadMapLibre } from "./maplibre";
import { buildStyle } from "./style/buildStyle";
import type { Project } from "./types";

/** Creates the map inside the returned ref and tracks selection + load errors. */
export function useWorldMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [previewing, setPreviewing] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);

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
      mapRef.current = map;
      map.addControl(new NavigationControl({ showCompass: false }), "bottom-right");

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
    };
  }, []);

  function focusAt(x: number, project?: Project){
    const map = mapRef.current;
    if (!map) return;
    const width = map.getContainer().clientWidth;
    const left = Math.max(0, (2*x-1) *width);
    map.easeTo({
      ...(project && {center: project.coordinates}),
      padding: { left, right: 0, top: 0, bottom: 0 },
      duration: 800,
    });
  }

  return {
    containerRef,
    previewing,
    selected,
    select: (project: Project) => {
      setSelected(project);
      focusAt(0.75, project);
    },
    clearPreviewing: () => setPreviewing(null),
    clearSelected: () => {
      setSelected(null);
      focusAt(0.5);
    },
    error,
  };
}
