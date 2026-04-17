'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Polygon, Circle, Popup, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { Rule, Flight, Violation } from '@/lib/types';

interface Props {
  rules: Rule[];
  flights: Flight[];
  violations: Violation[];
  drawingMode: 'none' | 'polygon' | 'circle';
  onMapClick?: (lat: number, lon: number) => void;
}

function ClickHandler({ onMapClick }: { onMapClick?: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function violationColor(violations: Violation[], waypoints: { lat: number; lon: number }[]) {
  return waypoints.map((wp) => {
    const v = violations.find((v) => v.location.lat === wp.lat && v.location.lon === wp.lon);
    if (!v) return '#22c55e';
    if (v.type === 'no-fly-zone') return '#ef4444';
    return '#f59e0b';
  });
}

export default function MapView({ rules, flights, violations, drawingMode, onMapClick }: Props) {
  return (
    <MapContainer
      center={[13.0297, 80.1030]}
      zoom={11}
      style={{ height: '100%', width: '100%' }}
      className="z-0"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <ClickHandler onMapClick={drawingMode !== 'none' ? onMapClick : undefined} />

      {/* Render rules */}
      {rules.map((rule) => {
        if (rule.geometry.type === 'polygon' && rule.geometry.coordinates) {
          const positions = rule.geometry.coordinates.map(([lon, lat]) => [lat, lon] as [number, number]);
          return (
            <Polygon key={rule.id} positions={positions} pathOptions={{ color: '#f97316', fillOpacity: 0.25 }}>
              <Popup>{rule.name}</Popup>
            </Polygon>
          );
        }
        if (rule.geometry.type === 'circle' && rule.geometry.center && rule.geometry.radius) {
          return (
            <Circle
              key={rule.id}
              center={rule.geometry.center}
              radius={rule.geometry.radius}
              pathOptions={{ color: '#f97316', fillOpacity: 0.25 }}
            >
              <Popup>{rule.name}</Popup>
            </Circle>
          );
        }
        return null;
      })}

      {/* Render flights */}
      {flights.map((flight) => {
        if (!flight.waypoints || flight.waypoints.length < 2) return null;
        const positions = flight.waypoints.map((wp) => [wp.lat, wp.lon] as [number, number]);
        const colors = violationColor(violations, flight.waypoints);
        // Draw segments with per-waypoint color
        return positions.slice(1).map((_, i) => (
          <Polyline
            key={`${flight.id}-${i}`}
            positions={[positions[i], positions[i + 1]]}
            pathOptions={{ color: colors[i], weight: 3 }}
          >
            <Popup>{flight.name} – segment {i + 1}</Popup>
          </Polyline>
        ));
      })}
    </MapContainer>
  );
}
