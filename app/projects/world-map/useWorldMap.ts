import { useEffect, useRef, useState } from "react";
import { Map as MapLibreMap } from "maplibre-gl";
import { CENTER_POINT, FOCUS_POINT, MOBILE_QUERY, PROJECT_PARAM, START_SLUG, START_ZOOM } from "./config";
import { loadProjects } from "./data";
import { attachProjectInteractions } from "./interactions";
import { loadMapLibre } from "./maplibre";
import { buildStyle } from "./style/buildStyle";
import type { Project } from "./types";
import { registerMarkerIcons } from "./markerIcons";

/**
 * Creates the map inside the returned ref and tracks selection + load errors.
 *
 * `linkedSlug` is the live ?project=<slug> value. Whenever it changes to a project,
 * that project's full view opens, exactly as "Explore" on its card would. Opening
 * or closing a project writes the URL back, so any open view can be linked and shared.
 *
 * Cache Components keeps this page mounted (hidden) between visits, so the link is
 * handled on every change, not just on first mount.
 */
export function useWorldMap(linkedSlug?: string | null) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [previewing, setPreviewing] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mapInstance, setMapInstance] = useState<MapLibreMap | null>(null);
  const bySlugRef = useRef<Map<string, Project> | null>(null);
  const selectedRef = useRef<Project | null>(null);
  // A linked slug waiting for the map (and project data) to be ready.
  const pendingSlug = useRef<string | null>(null);
  // The last linkedSlug handled; undefined so the first value counts as a change.
  const lastLinked = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;

    async function init() {
      const { Map: MapLibre, NavigationControl } = await loadMapLibre();
      const { collection, bySlug } = await loadProjects();
      if (cancelled || !containerRef.current) return;

      const start = bySlug.get(START_SLUG);
      // Start on the linked project, or on the one still open from an earlier visit.
      const focus = (pendingSlug.current && bySlug.get(pendingSlug.current)) || selectedRef.current;

      map = new MapLibre({
        container: containerRef.current,
        style: buildStyle(collection),
        center: focus?.coordinates ?? start?.coordinates ?? [0, 0],
        zoom: focus ? START_ZOOM + 1 : START_ZOOM,
      });
      bySlugRef.current = bySlug;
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
          // With a full view open, clicking another marker switches the view to it.
          if (selectedRef.current && next) {
            setSelected(next);
            setUrlProject(next.slug);
          }
        }
      });

      if (pendingSlug.current) openPending();
      else if (selectedRef.current) focusAt(focusPointForScreen(), selectedRef.current);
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

  // React to ?project=<slug> changing (a link from another page, or back/forward).
  // A slug that goes away is ignored: closing the view is what removes it.
  useEffect(() => {
    if (linkedSlug === lastLinked.current) return;
    lastLinked.current = linkedSlug;
    if (!linkedSlug) return;
    pendingSlug.current = linkedSlug;
    openPending();
  }, [linkedSlug]);

  /** Opens the pending linked project once the map and project data are ready. */
  function openPending() {
    const slug = pendingSlug.current;
    const bySlug = bySlugRef.current;
    if (!slug || !mapRef.current || !bySlug) return; // init() calls again when ready
    pendingSlug.current = null;

    const project = bySlug.get(slug);
    if (!project || slug === START_SLUG) {
      setUrlProject(null); // unknown slug: drop it from the URL
      return;
    }
    setPreviewing(null);
    setSelected(project);
    focusAt(focusPointForScreen(), project, Math.max(mapRef.current.getZoom(), START_ZOOM + 1));
  }

/** Moves the map's center to (x, y) as fractions of the screen, optionally flying to a project. */
function focusAt({ x, y }: { x: number; y: number }, project?: Project, zoom?: number) {
  const map = mapRef.current;
  if (!map) return;
  const { clientWidth: w, clientHeight: h } = map.getContainer();
  map.easeTo({
    ...(project && { center: project.coordinates }),
    ...(zoom !== undefined && { zoom }),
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
      setUrlProject(project.slug);
      focusAt(focusPointForScreen(), project);
    },
    clearPreviewing: () => setPreviewing(null),
    clearSelected: () => {
      setSelected(null);
      setUrlProject(null);
      focusAt(CENTER_POINT);
    },
    error,
  };
}

/** Writes ?project=<slug> (replace, not push, so Back still leaves the page). */
function setUrlProject(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set(PROJECT_PARAM, slug);
  else url.searchParams.delete(PROJECT_PARAM);
  if (url.href !== window.location.href) window.history.replaceState(null, "", url);
}
