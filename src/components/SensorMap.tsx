import { useEffect, useMemo } from "react";
import { LatLngBounds } from "leaflet";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import type { SensorRow } from "../types/sensor";

/** Etiketsiz koyu karo (yer adları yok). Kaynak: CARTO basemap listesi. */
const DARK_TILE = "https://{s}.basemaps.cartocdn.com/rastertiles/dark_nolabels/{z}/{x}/{y}{r}.png";
const TILE_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

function latestPerDevice(rows: SensorRow[]): SensorRow[] {
  const seen = new Set<string>();
  const out: SensorRow[] = [];
  for (const r of rows) {
    const key = r.device_id ?? `__null_${r.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  return out;
}

function MapFit({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length === 0) {
      map.setView([38.9, 35.2], 5.5);
      return;
    }
    if (positions.length === 1) {
      map.setView(positions[0]!, 13);
      return;
    }
    map.fitBounds(new LatLngBounds(positions), { padding: [36, 36], maxZoom: 16 });
  }, [map, positions]);
  return null;
}

export function SensorMap({ rows }: { rows: SensorRow[] }) {
  const sensorMarkers = useMemo(() => {
    return latestPerDevice(rows)
      .filter((r) => r.latitude != null && r.longitude != null)
      .map((r) => ({
        key: `s-${r.device_id ?? r.id}`,
        center: [r.latitude!, r.longitude!] as [number, number],
        title: r.device_id ?? "Cihaz",
        sub: "Sensör",
        rx: r.received_at,
      }));
  }, [rows]);

  const gatewayMarkers = useMemo(() => {
    const m = new Map<string, { lat: number; lng: number; rx: string | null }>();
    for (const r of rows) {
      if (
        r.gateway_id == null ||
        r.gateway_latitude == null ||
        r.gateway_longitude == null
      ) {
        continue;
      }
      if (!m.has(r.gateway_id)) {
        m.set(r.gateway_id, {
          lat: r.gateway_latitude,
          lng: r.gateway_longitude,
          rx: r.received_at,
        });
      }
    }
    return [...m.entries()].map(([gid, v]) => ({
      key: `g-${gid}`,
      center: [v.lat, v.lng] as [number, number],
      title: gid,
      sub: "Gateway",
      rx: v.rx,
    }));
  }, [rows]);

  const fitPositions = useMemo(
    () => [...sensorMarkers, ...gatewayMarkers].map((x) => x.center),
    [sensorMarkers, gatewayMarkers]
  );

  const hasMarkers = sensorMarkers.length > 0 || gatewayMarkers.length > 0;

  if (!hasMarkers) {
    return <div className="map-empty">Konum verisi yok.</div>;
  }

  return (
    <div className="map-shell">
      <MapContainer
        center={[38.9, 35.2]}
        zoom={6}
        style={{ height: "100%", width: "100%", background: "#0a0c0b" }}
        scrollWheelZoom
      >
        <TileLayer attribution={TILE_ATTR} url={DARK_TILE} subdomains="abcd" maxZoom={20} />
        <MapFit positions={fitPositions} />
        {sensorMarkers.map((mk) => (
          <CircleMarker
            key={mk.key}
            center={mk.center}
            radius={9}
            pathOptions={{
              color: "#5ee4ad",
              fillColor: "#5ee4ad",
              fillOpacity: 0.9,
              weight: 2,
            }}
          >
            <Popup>
              <div style={{ minWidth: 140 }}>
                <strong>{mk.title}</strong>
                <div style={{ fontSize: 11, marginTop: 4, opacity: 0.85 }}>{mk.sub}</div>
                <div style={{ fontSize: 11, marginTop: 4 }}>
                  {mk.center[0].toFixed(5)}, {mk.center[1].toFixed(5)}
                </div>
                {mk.rx && (
                  <div style={{ fontSize: 10, opacity: 0.75, marginTop: 4 }}>
                    {new Date(mk.rx).toLocaleString("tr-TR")}
                  </div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {gatewayMarkers.map((mk) => (
          <CircleMarker
            key={mk.key}
            center={mk.center}
            radius={8}
            pathOptions={{
              color: "#d4a84b",
              fillColor: "#d4a84b",
              fillOpacity: 0.85,
              weight: 2,
            }}
          >
            <Popup>
              <div style={{ minWidth: 140 }}>
                <strong>{mk.title}</strong>
                <div style={{ fontSize: 11, marginTop: 4, opacity: 0.85 }}>{mk.sub}</div>
                <div style={{ fontSize: 11, marginTop: 4 }}>
                  {mk.center[0].toFixed(5)}, {mk.center[1].toFixed(5)}
                </div>
                {mk.rx && (
                  <div style={{ fontSize: 10, opacity: 0.75, marginTop: 4 }}>
                    {new Date(mk.rx).toLocaleString("tr-TR")}
                  </div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="map-legend">
        <LegendChip color="#5ee4ad" label="Sensör" />
        <LegendChip color="#d4a84b" label="Gateway" />
      </div>
    </div>
  );
}

function LegendChip({ color, label }: { color: string; label: string }) {
  return (
    <span>
      <i style={{ background: color }} />
      {label}
    </span>
  );
}
