"use client"; // Needed if you're on Next.js; harmless in a Vite/React app.

import "maplibre-gl/dist/maplibre-gl.css";
import { MapError } from "./components/MapError";
import { ProjectCard } from "./components/ProjectCard";
import { useWorldMap } from "./useWorldMap";
import { ProjectView } from "./components/project-view/ProjectView";
import { MapCollectible } from "./components/MapCollectible";

type Props = {
  /** Live ?project=<slug> value: opens that project's full view whenever it changes. */
  linkedSlug?: string | null;
};

export default function WorldMap({ linkedSlug }: Props) {
  const { map, containerRef, previewing, selected, select, clearPreviewing, clearSelected, error } =
    useWorldMap(linkedSlug);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {map && (
        <>
          <MapCollectible map={map} id="dogBiscuit" coordinates={[-0.12275181833896909, 41.41311155827208]} />
          <MapCollectible map={map} id="pbjSandwich" coordinates={[-57.84039314034848, -43.65354293168969]} />
        </>
      )}

      {error && <MapError message={error} />}
      {selected ? (
        <ProjectView project={selected} onClose={clearSelected} />
      ) : (
        previewing && (
          <ProjectCard project={previewing} onClose={clearPreviewing} onSelect={select} />
        )
      )}
    </div>
  );
}
