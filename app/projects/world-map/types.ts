import type { FeatureCollection, Point } from "geojson";

/** Raw properties as they appear in projects.geojson. */
export type ProjectProps = {
  title?: string | null;
  slug?: string | null;
  tags?: string | null;
  url?: string | null;
  thumbnail?: string | null;
  zone?: string | null;
  order?: number | null;
};

export type ProjectCollection = FeatureCollection<Point, ProjectProps>;

/** A cleaned-up project, ready for the UI. */
export type Project = {
  slug: string;
  title: string;
  tags: string[];
  url: string;
  thumbnail: string;
  zone: string | null;
  coordinates: [number, number];
};
