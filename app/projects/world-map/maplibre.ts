// Loads MapLibre + the PMTiles protocol lazily so they only ever run in the browser.

let protocolRegistered = false;

export async function loadMapLibre() {
  const maplibre = await import("maplibre-gl");
  const { Protocol } = await import("pmtiles");

  if (!protocolRegistered) {
    // Tell MapLibre where its background worker file is (needed with Next.js 15+).
    maplibre.setWorkerUrl(
      new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString(),
    );
    maplibre.addProtocol("pmtiles", new Protocol().tile);
    protocolRegistered = true;
  }

  return maplibre;
}
