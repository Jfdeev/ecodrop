"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Partner } from "@/db";

const CARIACICA_CENTER: [number, number] = [-20.305, -40.405];

const dropIcon = L.divIcon({
  className: "ecodrop-marker",
  html: `<div style="background:#16A34A;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 6px rgba(0,0,0,.25);border:2px solid white;">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="white" style="transform:rotate(45deg);">
      <path d="M12 2c-3 4-6 7-6 11a6 6 0 0 0 12 0c0-4-3-7-6-11z"/>
    </svg>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28],
});

function FitToMarkers({ partners }: { partners: Partner[] }) {
  const map = useMap();
  useEffect(() => {
    if (partners.length === 0) return;
    const bounds = L.latLngBounds(
      partners.map((p) => [p.latitude, p.longitude] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
  }, [partners, map]);
  return null;
}

type Props = {
  partners: Partner[];
  interactive?: boolean;
};

export function MapView({ partners, interactive = true }: Props) {
  return (
    <MapContainer
      center={CARIACICA_CENTER}
      zoom={12}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
      dragging={interactive}
      zoomControl={interactive}
      attributionControl={false}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <FitToMarkers partners={partners} />
      {partners.map((p) => (
        <Marker key={p.id} position={[p.latitude, p.longitude]} icon={dropIcon}>
          <Popup>
            <div className="min-w-[180px]">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-gray-600">
                {p.street}, {p.number} · {p.neighborhood}
              </p>
              {p.openingHours && (
                <p className="mt-1 text-[11px] text-gray-500">
                  {p.openingHours}
                </p>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
