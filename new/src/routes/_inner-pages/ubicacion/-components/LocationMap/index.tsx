import type { Map as MapLibreMap } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import "#/styles/overrides/maplibre-overrides.css";
import styles from "./styles.module.css";

// OpenFreeMap: keyless vector tiles. Positron is the light twin of Dark Matter.
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

const COOPERATIVE_GESTURES_LOCALE = {
  "CooperativeGesturesHandler.WindowsHelpText":
    "Usá Ctrl + scroll para hacer zoom en el mapa",
  "CooperativeGesturesHandler.MacHelpText":
    "Usá ⌘ + scroll para hacer zoom en el mapa",
  "CooperativeGesturesHandler.MobileHelpText":
    "Usá dos dedos para mover el mapa",
};

type Props = {
  lat: number;
  lng: number;
};

export function LocationMap({ lat, lng }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let map: MapLibreMap | undefined;
    let cancelled = false;

    // Imported lazily: maplibre-gl touches browser globals and the route is prerendered.
    import("maplibre-gl").then((maplibregl) => {
      if (cancelled) return;

      // MapLibre derives the worker path from its own module URL, which Vite's
      // dependency pre-bundling and hashed build output both break.
      maplibregl.setWorkerUrl(workerUrl);

      map = new maplibregl.Map({
        container,
        style: STYLE_URL,
        center: [lng, lat],
        zoom: 15,
        // Plain scroll keeps scrolling the page; Ctrl/⌘ + scroll zooms the map.
        cooperativeGestures: true,
        locale: COOPERATIVE_GESTURES_LOCALE,
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: false,
      });

      map.touchZoomRotate.disableRotation();
      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        "top-left",
      );
      // The basemap licence forbids collapsing the attribution behind a click.
      map.addControl(
        new maplibregl.AttributionControl({ compact: false }),
        "bottom-right",
      );

      const markerEl = document.createElement("div");
      markerEl.className = styles.marker;
      markerEl.setAttribute("aria-hidden", "true");

      new maplibregl.Marker({ element: markerEl, anchor: "bottom" })
        .setLngLat([lng, lat])
        .addTo(map);
    });

    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [lat, lng]);

  return <div className={styles.mapContainer} ref={containerRef} />;
}
