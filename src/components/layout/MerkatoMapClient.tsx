"use client";

import { useEffect, useState } from "react";
import type { DivIcon } from "leaflet";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
} from "react-leaflet";

const MERKATO: [number, number] = [9.03, 38.74];

function MapReveal() {
  const map = useMap();

  useEffect(() => {
    map.setView([9.02, 38.72], 12, { animate: false });
    const timer = window.setTimeout(() => {
      map.flyTo(MERKATO, 16, {
        animate: true,
        duration: 3.4,
        easeLinearity: 0.18,
      });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [map]);

  return null;
}

export function MerkatoMapClient() {
  const [markerIcon, setMarkerIcon] = useState<DivIcon | null>(null);

  useEffect(() => {
    import("leaflet").then(({ default: L }) => {
      setMarkerIcon(
        L.divIcon({
          className: "merkato-marker",
          html: '<span class="merkato-marker__core"></span><span class="merkato-marker__pulse"></span>',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
      );
    });
  }, []);

  return (
    <div className="merkato-map absolute inset-0">
      <MapContainer
        center={MERKATO}
        zoom={12}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        dragging={false}
        touchZoom={false}
        keyboard={false}
        className="h-full w-full"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          subdomains={["a", "b", "c"]}
        />
        <MapReveal />
        {markerIcon ? <Marker position={MERKATO} icon={markerIcon} /> : null}
      </MapContainer>
    </div>
  );
}
