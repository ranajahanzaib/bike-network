"use client";

import { ODConnection, Station } from "@/lib/api";
import { ArcLayer, PolygonLayer, ScatterplotLayer } from "@deck.gl/layers";
import DeckGL from "@deck.gl/react";
import { RefreshCw, ZoomIn, ZoomOut } from "lucide-react";
import { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";

interface InteractiveMapProps {
  stations: Station[];
  connections?: ODConnection[];
  hexagons?: any[];
  selectedStation?: Station | null;
  onSelectStation?: (station: Station | null) => void;
  showArcs?: boolean;
  showHexagons?: boolean;
  colorMode?: "imbalance" | "activity" | "community";
}

const INITIAL_VIEW_STATE = {
  longitude: -73.985,
  latitude: 40.735,
  zoom: 11.7,
  pitch: 22,
  bearing: -15,
  maxZoom: 18,
  minZoom: 9,
};

export default function InteractiveMap({
  stations = [],
  connections = [],
  hexagons = [],
  selectedStation,
  onSelectStation,
  showArcs = true,
  showHexagons = false,
  colorMode = "imbalance",
}: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const [hoverInfo, setHoverInfo] = useState<any>(null);

  // Initialize MapLibre GL background map with dark base
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          "osm-dark": {
            type: "raster",
            tiles: [
              "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
            ],
            tileSize: 256,
            attribution: "© Esri, HERE, Garmin, © OpenStreetMap contributors",
          },
        },
        layers: [
          {
            id: "osm-dark-tiles",
            type: "raster",
            source: "osm-dark",
            minzoom: 0,
            maxzoom: 19,
          },
        ],
      },
      center: [INITIAL_VIEW_STATE.longitude, INITIAL_VIEW_STATE.latitude],
      zoom: INITIAL_VIEW_STATE.zoom,
      pitch: INITIAL_VIEW_STATE.pitch,
      bearing: INITIAL_VIEW_STATE.bearing,
      interactive: false, // Deck.gl manages pan/zoom interaction
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Synchronize deck.gl view state with MapLibre camera
  const onViewStateChange = ({ viewState: nextViewState }: any) => {
    setViewState(nextViewState);
    if (mapRef.current) {
      mapRef.current.jumpTo({
        center: [nextViewState.longitude, nextViewState.latitude],
        zoom: nextViewState.zoom,
        bearing: nextViewState.bearing,
        pitch: nextViewState.pitch,
      });
    }
  };

  // Station color resolver based on selected mode
  const getStationColor = (s: Station): [number, number, number, number] => {
    if (selectedStation?.station_id === s.station_id) {
      return [244, 211, 94, 255]; // Yellow highlight (#F4D35E)
    }

    if (colorMode === "imbalance") {
      const imb = s.normalized_imbalance ?? 0;
      if (imb >= 0.15) {
        return [56, 189, 248, 220]; // Cyan Accumulation Sink (#38BDF8)
      } else if (imb <= -0.15) {
        return [249, 115, 96, 220]; // Coral Depletion Source (#F97360)
      }
      return [132, 147, 165, 180]; // Balanced Hub (#8493A5)
    }

    if (colorMode === "community") {
      const c = (s.community_id ?? 0) % 4;
      const palette: [number, number, number, number][] = [
        [59, 130, 246, 220],
        [168, 85, 247, 220],
        [16, 185, 129, 220],
        [245, 158, 11, 220],
      ];
      return palette[c];
    }

    // Default Activity: intensity by activity
    return [96, 165, 250, Math.min(255, Math.max(100, s.activity))];
  };

  // Build deck.gl layers
  const layers = [
    // 1. Spatial H3 Hexagons Layer
    showHexagons &&
      new PolygonLayer({
        id: "h3-hexagons-layer",
        data: hexagons,
        getPolygon: (d: any) => d.polygon,
        getFillColor: (d: any) => {
          const net = d.net_flow || 0;
          return net > 0 ? [56, 189, 248, 60] : [249, 115, 96, 60];
        },
        getLineColor: [37, 49, 62, 150],
        getLineWidth: 1.5,
        lineWidthUnits: "pixels",
        pickable: true,
        onHover: (info) =>
          setHoverInfo(info.object ? { type: "hex", ...info } : null),
      }),

    // 2. Origin-Destination Arcs Layer
    showArcs &&
      new ArcLayer({
        id: "od-connections-arc-layer",
        data: connections,
        getSourcePosition: (d: ODConnection) => [d.start_lng, d.start_lat],
        getTargetPosition: (d: ODConnection) => [d.end_lng, d.end_lat],
        getSourceColor: [249, 115, 96, 140], // Departs from coral
        getTargetColor: [56, 189, 248, 180], // Arrives at cyan
        getWidth: (d: ODConnection) =>
          Math.min(6, Math.max(1.2, Math.sqrt(d.trip_count) * 0.4)),
        pickable: true,
        onHover: (info) =>
          setHoverInfo(info.object ? { type: "arc", ...info } : null),
      }),

    // 3. Stations Scatterplot Nodes Layer
    new ScatterplotLayer({
      id: "stations-node-layer",
      data: stations,
      getPosition: (d: Station) => [d.longitude, d.latitude],
      getRadius: (d: Station) =>
        Math.max(35, Math.min(180, (d.activity || 100) * 0.35)),
      getFillColor: (d: Station) => getStationColor(d),
      getLineColor: [255, 255, 255, 200],
      lineWidthMinPixels: 1.5,
      stroked: true,
      pickable: true,
      autoHighlight: true,
      highlightColor: [244, 211, 94, 200],
      onClick: (info) => {
        if (info.object && onSelectStation) {
          onSelectStation(info.object as Station);
        }
      },
      onHover: (info) =>
        setHoverInfo(info.object ? { type: "station", ...info } : null),
    }),
  ].filter(Boolean);

  const resetCamera = () => {
    onViewStateChange({ viewState: INITIAL_VIEW_STATE });
  };

  return (
    <div className="relative w-full h-full min-h-[450px] overflow-hidden bg-[#080C12]">
      {/* MapLibre GL Base Map */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" />

      {/* deck.gl GPU Layer Overlay */}
      <DeckGL
        viewState={viewState}
        onViewStateChange={onViewStateChange}
        controller={{ dragRotate: true, touchRotate: true }}
        layers={layers}
      />

      {/* Floating Controls */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 bg-[#101720]/90 backdrop-blur-md border border-[#25313E] p-1.5 rounded-lg shadow-xl">
        <button
          onClick={() =>
            onViewStateChange({
              viewState: {
                ...viewState,
                zoom: Math.min(18, viewState.zoom + 0.8),
              },
            })
          }
          className="p-1.5 text-[#94A3B8] hover:text-[#EDF3F8] hover:bg-[#151E29] rounded transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() =>
            onViewStateChange({
              viewState: {
                ...viewState,
                zoom: Math.max(9, viewState.zoom - 0.8),
              },
            })
          }
          className="p-1.5 text-[#94A3B8] hover:text-[#EDF3F8] hover:bg-[#151E29] rounded transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          onClick={resetCamera}
          className="p-1.5 text-[#94A3B8] hover:text-[#EDF3F8] hover:bg-[#151E29] rounded transition-colors"
          title="Reset Camera"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Contextual Hover Tooltip */}
      {hoverInfo && hoverInfo.object && (
        <div
          className="pointer-events-none absolute z-30 bg-[#101720]/95 backdrop-blur-md border border-[#25313E] p-3 rounded-lg shadow-2xl text-xs max-w-xs"
          style={{ left: hoverInfo.x + 12, top: hoverInfo.y + 12 }}
        >
          {hoverInfo.type === "station" && (
            <div className="space-y-1">
              <div className="font-semibold text-[#EDF3F8]">
                {hoverInfo.object.station_name}
              </div>
              <div className="text-[11px] text-[#94A3B8] font-mono">
                {hoverInfo.object.borough} · ID: {hoverInfo.object.station_id}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-[#25313E] text-[11px]">
                <div>
                  <span className="text-[#94A3B8]">Activity: </span>
                  <span className="font-mono font-medium text-[#EDF3F8]">
                    {hoverInfo.object.activity?.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-[#94A3B8]">Net Flow: </span>
                  <span
                    className={`font-mono font-medium ${
                      (hoverInfo.object.net_flow || 0) >= 0
                        ? "text-sky-400"
                        : "text-rose-400"
                    }`}
                  >
                    {(hoverInfo.object.net_flow || 0) > 0 ? "+" : ""}
                    {hoverInfo.object.net_flow}
                  </span>
                </div>
              </div>
            </div>
          )}

          {hoverInfo.type === "arc" && (
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-[#EDF3F8]">
                {hoverInfo.object.start_station_name} →{" "}
                {hoverInfo.object.end_station_name}
              </div>
              <div className="text-[11px] text-[#94A3B8] font-mono">
                Trips:{" "}
                <span className="text-[#EDF3F8]">
                  {hoverInfo.object.trip_count}
                </span>{" "}
                | Asymmetry:{" "}
                <span className="text-sky-400">
                  {hoverInfo.object.directional_asymmetry}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
