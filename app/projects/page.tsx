import { Suspense } from "react";
import ProjectAtlas, { MapFrame } from "./ProjectAtlas";

export default function ProjectPage() {
  // ProjectAtlas reads ?project=<slug>, so it renders in the browser behind this boundary.
  return (
    <Suspense fallback={<MapFrame />}>
      <ProjectAtlas />
    </Suspense>
  );
}
