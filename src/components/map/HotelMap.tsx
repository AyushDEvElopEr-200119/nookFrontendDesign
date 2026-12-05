"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";

export type MapPin = { id: string; lat: number; lng: number; label: string };

function FitBounds({ pins }: { pins: MapPin[] }) {
  const map = useMap();
  const key = pins.map((p) => p.id).join(",");
  useEffect(() => {
    if (!pins.length) return;
    if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], 14);
    else map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), { padding: [40, 40] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function PanTo({ pin }: { pin?: MapPin }) {
  const map = useMap();
  useEffect(() => {
    if (pin && !map.getBounds().pad(-0.15).contains([pin.lat, pin.lng])) {
      map.panTo([pin.lat, pin.lng], { animate: true });
    }
  }, [pin, map]);
  return null;
}

export default function HotelMap({
  pins,
  activeId,
  onSelect,
  onHover,
  interactive = true,
  variant = "price",
}: {
  pins: MapPin[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  interactive?: boolean;
  variant?: "price" | "dot";
}) {
  const icons = useMemo(() => {
    const m = new Map<string, L.DivIcon>();
    pins.forEach((p) => {
      const active = p.id === activeId;
      m.set(
        p.id,
        L.divIcon({
          className: "",
          html:
            variant === "dot"
              ? `<div class="nook-dot"></div>`
              : `<div class="nook-pin${active ? " is-active" : ""}">${p.label}</div>`,
          iconSize: [0, 0],
        }),
      );
    });
    return m;
  }, [pins, activeId, variant]);

  const center: [number, number] = pins.length ? [pins[0].lat, pins[0].lng] : [51.5, -0.12];
  const activePin = pins.find((p) => p.id === activeId);

  return (
    <MapContainer
      center={center}
      zoom={13}
      scrollWheelZoom={interactive}
      dragging={interactive}
      zoomControl={interactive}
      attributionControl
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds pins={pins} />
      {interactive && <PanTo pin={activePin} />}
      {pins.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={icons.get(p.id)}
          zIndexOffset={p.id === activeId ? 1000 : 0}
          eventHandlers={{
            click: () => onSelect?.(p.id),
            mouseover: () => onHover?.(p.id),
            mouseout: () => onHover?.(null),
          }}
        >
          {variant === "dot" && <Tooltip direction="top" offset={[0, -10]}>{p.label}</Tooltip>}
        </Marker>
      ))}
    </MapContainer>
  );
}
