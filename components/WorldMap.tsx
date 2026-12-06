"use client"; // Needed if you're on Next.js; harmless in a Vite/React app.

import { useEffect, useRef, useState } from "react";
import type {
  ExpressionSpecification,
  Map as MapLibreMap,
  StyleSpecification,
} from "maplibre-gl";
import type { Feature, FeatureCollection, Point } from "geojson";
import "maplibre-gl/dist/maplibre-gl.css";

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

const TILES_PATH = "/map/world.pmtiles"; // public/map/world.pmtiles
const PROJECTS_PATH = "/map/projects.geojson"; // public/map/projects.geojson
const START_SLUG = "portfolio"; // the "You Are Here" point
const START_ZOOM = 5; // lower = see more of the world at load

// Free hosted fonts so labels work right away. Swap for a fantasy font later.
const GLYPHS =
  "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf";
const FONT_REGULAR = ["Noto Sans Regular"];
const FONT_BOLD = ["Noto Sans Medium"];

const COLORS = {
  sea: "#a9c8cc",
  coastGlow: "#d6e8e6",
  land: "#eadfbf",
  coastline: "#6f5b3e",
  river: "#5f93b0",
  road: "#8a6d48",
  ink: "#3f3222",
  halo: "#f4ecd8",
  start: "#e0b23c",
  unexplored: "#000000",
  zoneDefault: "#6b5a3e",
  citadel: "#7b5ea7",
  market: "#c9822f",
  workshop: "#3f7f99",
  wilds: "#a8432f",
};

const ZONE_NAMES: Record<string, string> = {
  citadel: "Mainline Keep",
  market: "Merge Harbor",
  workshop: "The Build Foundry",
  wilds: "Debugmire",
  unexplored: "Unexplored",
};

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */

type ProjectProps = {
  title?: string | null;
  slug?: string | null;
  tags?: string | null;
  url?: string | null;
  thumbnail?: string | null;
  zone?: string | null;
  order?: number | null;
};

type ProjectCollection = FeatureCollection<Point, ProjectProps>;

export type Project = {
  slug: string;
  title: string;
  tags: string[];
  url: string;
  thumbnail: string;
  zone: string | null;
  coordinates: [number, number];
};

// Trim stray spaces/line breaks (e.g. the "\n" in thumbnail) from every text value.
function cleanCollection(raw: ProjectCollection): ProjectCollection {
  return {
    ...raw,
    features: raw.features.map((f) => ({
      ...f,
      properties: Object.fromEntries(
        Object.entries(f.properties ?? {}).map(([k, v]) => [
          k,
          typeof v === "string" ? v.trim() : v,
        ]),
      ) as ProjectProps,
    })),
  };
}

function toProject(f: Feature<Point, ProjectProps>): Project {
  const p = f.properties ?? {};
  const thumb = p.thumbnail ?? "";
  return {
    slug: p.slug ?? "",
    title: p.title ?? "Untitled",
    tags: (p.tags ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    url: p.url ?? "",
    thumbnail:
      !thumb || thumb.startsWith("/") || thumb.startsWith("http")
        ? thumb
        : `/${thumb}`,
    zone: p.zone ?? null,
    coordinates: f.geometry.coordinates as [number, number],
  };
}

/* ------------------------------------------------------------------ */
/* Map style                                                           */
/* ------------------------------------------------------------------ */

function zoneColor(): ExpressionSpecification {
  return [
    "match",
    ["get", "zone"],
    "citadel", COLORS.citadel,
    "market", COLORS.market,
    "workshop", COLORS.workshop,
    "wilds", COLORS.wilds,
    "start", COLORS.start,
    "unexplored", COLORS.unexplored,
    COLORS.zoneDefault,
  ];
}

// Azgaar's default biome IDs → parchment-friendly colors.
function biomeColor(): ExpressionSpecification {
  return [
    "match",
    ["to-number", ["get", "biome"]],
    1, "#e8cf8a", // hot desert
    2, "#ddd6bb", // cold desert
    3, "#d8c97c", // savanna
    4, "#c6d28c", // grassland
    5, "#a3c172", // tropical seasonal forest
    6, "#93b56d", // temperate deciduous forest
    7, "#74a25b", // tropical rainforest
    8, "#6f9c6c", // temperate rainforest
    9, "#819d7c", // taiga
    10, "#cbd0c1", // tundra
    11, "#f3f5f2", // glacier
    12, "#97ab8c", // wetland
    COLORS.land,
  ];
}

function buildStyle(projects: ProjectCollection): StyleSpecification {
  const isStart: ExpressionSpecification = ["==", ["get", "slug"], START_SLUG];
  const isPath: ExpressionSpecification = ["==", ["get", "type"], "path"];

  return {
    version: 8,
    glyphs: GLYPHS,
    sources: {
      world: {
        type: "vector",
        url: `pmtiles://${window.location.origin}${TILES_PATH}`,
      },
      projects: {
        type: "geojson",
        data: projects,
        promoteId: "slug", // lets us highlight a project on hover
      },
    },
    layers: [
      { id: "sea", type: "background", paint: { "background-color": COLORS.sea } },

      // Soft glow around the coast, drawn under the land
      {
        id: "coast-glow",
        type: "line",
        source: "world",
        "source-layer": "land",
        paint: { "line-color": COLORS.coastGlow, "line-width": 10, "line-blur": 4 },
      },
      {
        id: "land",
        type: "fill",
        source: "world",
        "source-layer": "land",
        paint: { "fill-color": COLORS.land },
      },
      {
        id: "biomes",
        type: "fill",
        source: "world",
        "source-layer": "biomes",
        paint: { "fill-color": biomeColor(), "fill-opacity": 0.85 },
      },
      {
        id: "biome-edges",
        type: "line",
        source: "world",
        "source-layer": "biomes",
        minzoom: 4,
        paint: { "line-color": COLORS.coastline, "line-opacity": 0.15, "line-width": 0.6 },
      },
      {
        id: "coastline",
        type: "line",
        source: "world",
        "source-layer": "land",
        paint: { "line-color": COLORS.coastline, "line-width": 1.5 },
      },

      // Zones: tinted regions with dashed borders
      {
        id: "zones-fill",
        type: "fill",
        source: "world",
        "source-layer": "zones",
        paint: { "fill-color": zoneColor(), "fill-opacity": 0.18 },
      },
      {
        id: "zones-outline",
        type: "line",
        source: "world",
        "source-layer": "zones",
        paint: {
          "line-color": zoneColor(),
          "line-width": 1.5,
          "line-opacity": 0.7,
          "line-dasharray": [2, 2],
        },
      },

      {
        id: "rivers",
        type: "line",
        source: "world",
        "source-layer": "rivers",
        paint: {
          "line-color": COLORS.river,
          "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.6, 8, 2.5],
        },
      },

      // Background Azgaar roads: thin and dashed
      {
        id: "roads",
        type: "line",
        source: "world",
        "source-layer": "roads",
        filter: ["!", isPath],
        paint: {
          "line-color": COLORS.road,
          "line-width": 4,
          "line-opacity": 0.7,
          "line-dasharray": [3, 2],
        },
      },
      // Your project paths: bold, colored by zone
      {
        id: "paths-casing",
        type: "line",
        source: "world",
        "source-layer": "roads",
        filter: isPath,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": COLORS.halo, "line-width": 6 },
      },
      {
        id: "paths",
        type: "line",
        source: "world",
        "source-layer": "roads",
        filter: isPath,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": zoneColor(), "line-width": 3 },
      },
      {
        id: "road-labels",
        type: "symbol",
        source: "world",
        "source-layer": "roads",
        filter: ["has", "name"],
        minzoom: 5,
        layout: {
          "symbol-placement": "line",
          "text-field": ["get", "name"],
          "text-font": FONT_REGULAR,
          "text-size": 11,
        },
        paint: { "text-color": COLORS.ink, "text-halo-color": COLORS.halo, "text-halo-width": 1.5 },
      },

      {
        id: "zone-labels",
        type: "symbol",
        source: "world",
        "source-layer": "zones",
        maxzoom: 7,
        layout: {
          "text-field": [
            "match",
            ["get", "zone"],
            "citadel", ZONE_NAMES.citadel,
            "market", ZONE_NAMES.market,
            "workshop", ZONE_NAMES.workshop,
            "wilds", ZONE_NAMES.wilds,
            "unexplored", ZONE_NAMES.unexplored,
            "",
          ],
          "text-font": FONT_BOLD,
          "text-size": 18,
          "text-transform": "uppercase",
          "text-letter-spacing": 0.2,
        },
        paint: { "text-color": zoneColor(), "text-halo-color": COLORS.halo, "text-halo-width": 2 },
      },

      // Projects
      {
        id: "start-halo",
        type: "circle",
        source: "projects",
        filter: isStart,
        paint: { "circle-radius": 16, "circle-color": COLORS.start, "circle-opacity": 0.3 },
      },
      {
        id: "projects-circle",
        type: "circle",
        source: "projects",
        paint: {
          "circle-radius": [
            "case",
            ["boolean", ["feature-state", "hover"], false], 10,
            isStart, 8,
            7,
          ],
          "circle-color": ["case", isStart, COLORS.start, zoneColor()],
          "circle-stroke-color": "#ffffff",
          "circle-stroke-width": 2,
        },
      },
      {
        id: "projects-label",
        type: "symbol",
        source: "projects",
        layout: {
          "text-field": ["get", "title"],
          "text-font": FONT_BOLD,
          "text-size": 13,
          "text-anchor": "top",
          "text-offset": [0, 1.1],
        },
        paint: { "text-color": COLORS.ink, "text-halo-color": COLORS.halo, "text-halo-width": 2 },
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

let protocolRegistered = false;

export default function WorldMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;

    async function init() {
      // Imported here so it only ever runs in the browser.
      const { Map: MapLibre, NavigationControl, addProtocol, setWorkerUrl } =
        await import("maplibre-gl");
      const { Protocol } = await import("pmtiles");

      if (!protocolRegistered) {
        // Tell MapLibre where its background worker file is (needed with Next.js 15+).
        setWorkerUrl(
          new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString(),
        );
        addProtocol("pmtiles", new Protocol().tile);
        protocolRegistered = true;
      }

      const res = await fetch(PROJECTS_PATH);
      if (!res.ok) throw new Error(`Couldn't load ${PROJECTS_PATH} (${res.status})`);
      const projects = cleanCollection(await res.json());
      if (cancelled || !containerRef.current) return;

      const bySlug = new Map<string, Project>(
        projects.features.map((f) => [f.properties?.slug ?? "", toProject(f)]),
      );
      const start = bySlug.get(START_SLUG);

      const m = new MapLibre({
        container: containerRef.current,
        style: buildStyle(projects),
        center: start?.coordinates ?? [0, 0],
        zoom: START_ZOOM,
      });
      map = m;
      m.addControl(new NavigationControl({ showCompass: false }), "bottom-right");

      // Hover highlight
      let hovered: string | null = null;
      m.on("mousemove", "projects-circle", (e) => {
        const slug = e.features?.[0]?.properties?.slug as string | undefined;
        if (!slug) return;
        m.getCanvas().style.cursor = "pointer";
        if (hovered && hovered !== slug) {
          m.setFeatureState({ source: "projects", id: hovered }, { hover: false });
        }
        hovered = slug;
        m.setFeatureState({ source: "projects", id: slug }, { hover: true });
      });
      m.on("mouseleave", "projects-circle", () => {
        m.getCanvas().style.cursor = "";
        if (hovered) m.setFeatureState({ source: "projects", id: hovered }, { hover: false });
        hovered = null;
      });

      // Click → fly there and open the card
      m.on("click", "projects-circle", (e) => {
        const slug = e.features?.[0]?.properties?.slug as string | undefined;
        const project = slug ? bySlug.get(slug) : undefined;
        if (!project) return;
        m.flyTo({
          center: project.coordinates,
          zoom: Math.max(m.getZoom(), START_ZOOM + 1),
          speed: 0.8,
        });
        setSelected(project.slug === START_SLUG ? null : project);
      });
    }

    init().catch((err: unknown) => {
      console.error(err);
      if (!cancelled) setError(err instanceof Error ? err.message : String(err));
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {error && (
        <div className="absolute bottom-4 left-4 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          Map failed to load: {error}
        </div>
      )}

      {selected && <ProjectCard project={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function ProjectCard({ project, onClose }: { project: Project; onClose: () => void }) {
  return (
    <aside className="absolute right-4 top-16 z-10 w-80 max-w-[calc(100%-2rem)] overflow-hidden rounded-lg border border-amber-900/30 bg-[#f4ecd8] text-stone-800 shadow-xl">
      {project.thumbnail && (
        <img
          src={project.thumbnail}
          alt=""
          className="h-40 w-full object-cover"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
      )}
      <div className="p-4">
        <div className="mb-1 flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight">{project.title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded px-2 text-xl leading-none text-stone-500 hover:bg-stone-200"
          >
            ×
          </button>
        </div>

        {project.zone && ZONE_NAMES[project.zone] && (
          <p className="mb-3 text-xs uppercase tracking-widest text-stone-500">
            {ZONE_NAMES[project.zone]}
          </p>
        )}

        {project.tags.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-amber-900/10 px-2 py-0.5 text-xs">
                {tag}
              </li>
            ))}
          </ul>
        )}

        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded bg-stone-800 px-3 py-1.5 text-sm text-amber-50 hover:bg-stone-700"
          >
            Visit project →
          </a>
        )}
      </div>
    </aside>
  );
}