import { useEffect, useMemo, useState, type ReactNode } from "react";
import * as XLSX from "xlsx";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { METRIC_DISPLAY } from "../constants/sensorFields";
import type { SensorRow } from "../types/sensor";

const CHART_HEIGHT = 300;
const CHART_MARGIN = { top: 38, right: 14, left: 2, bottom: 6 };

const axis = { stroke: "#8aa399", fontSize: 13 };
const grid = { stroke: "#2a3830", strokeDasharray: "3 6" as const };
const tooltipStyle = {
  background: "#141c18",
  border: "1px solid #2a3830",
  borderRadius: 8,
  color: "#e8f0eb",
  fontSize: 13,
};

const legendTop = {
  verticalAlign: "top" as const,
  align: "center" as const,
  height: 38,
  iconSize: 12,
  wrapperStyle: { fontSize: 14, paddingBottom: 8, top: 20, fontWeight: 500 },
};

type Point = {
  label: string;
  soil_moisture: number | null;
  soil_temperature_c: number | null;
  nitrogen: number | null;
  phosphorus: number | null;
  potassium: number | null;
};

function deviceIdsFromRows(rows: SensorRow[]): string[] {
  const s = new Set<string>();
  for (const r of rows) {
    if (r.device_id) s.add(r.device_id);
  }
  return [...s].sort();
}

function rowsToPoints(rows: SensorRow[], deviceId: string): Point[] {
  const sorted = rows
    .filter((r) => r.device_id === deviceId && r.received_at)
    .sort((a, b) => +new Date(a.received_at!) - +new Date(b.received_at!));

  let pts: Point[] = sorted.map((r) => {
    const d = new Date(r.received_at!);
    return {
      label: d.toLocaleString("tr-TR", {
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      soil_moisture: r.soil_moisture,
      soil_temperature_c: r.soil_temperature_c,
      nitrogen: r.nitrogen,
      phosphorus: r.phosphorus,
      potassium: r.potassium,
    };
  });

  if (pts.length > 96) {
    pts = pts.filter((_, i) => i % 2 === 0);
  }
  return pts;
}

export function SensorCharts({ rows }: { rows: SensorRow[] }) {
  const deviceIds = useMemo(() => deviceIdsFromRows(rows), [rows]);
  const [deviceIndex, setDeviceIndex] = useState(0);

  useEffect(() => {
    if (deviceIndex >= deviceIds.length) setDeviceIndex(0);
  }, [deviceIds.length, deviceIndex]);

  const deviceId = deviceIds[deviceIndex] ?? "";
  const points = useMemo(() => (deviceId ? rowsToPoints(rows, deviceId) : []), [rows, deviceId]);

  const handleExport = () => {
    const data = rows.map((r) => ({
      "Tarih/Saat": r.received_at ? new Date(r.received_at).toLocaleString("tr-TR") : "",
      "Cihaz ID": r.device_id,
      "Ağ Geçidi": r.gateway_id,
      "Toprak Nemi": r.soil_moisture,
      "Sıcaklık (°C)": r.soil_temperature_c,
      "Azot (N)": r.nitrogen,
      "Fosfor (P)": r.phosphorus,
      "Potasyum (K)": r.potassium,
      "Sinyal (RSSI)": r.rssi,
      "SNR": r.snr,
      "Enlem": r.latitude,
      "Boylam": r.longitude,
      "Rakım": r.altitude,
      "Konum Kaynağı": r.location_source,
      "Ağ Geçidi Enlem": r.gateway_latitude,
      "Ağ Geçidi Boylam": r.gateway_longitude,
      "Ağ Geçidi Rakım": r.gateway_altitude,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sensör Verileri");
    XLSX.writeFile(workbook, "sensor_verileri.xlsx");
  };

  if (deviceIds.length === 0) {
    return <p className="muted-line">Cihaz ID yok.</p>;
  }

  return (
    <div className="chart-stack">
      <div className="chart-toolbar">
        <label htmlFor="chart-device">Cihaz</label>
        <select
          id="chart-device"
          className="ui-select"
          value={deviceId}
          onChange={(e) => {
            const i = deviceIds.indexOf(e.target.value);
            if (i >= 0) setDeviceIndex(i);
          }}
        >
          {deviceIds.map((id) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>
        <button
          onClick={handleExport}
          className="ui-select"
          style={{ marginLeft: "auto", background: "var(--accent-soft)", color: "var(--accent)", fontWeight: 600, border: "1px solid rgba(94, 228, 173, 0.3)" }}
        >
          Excel Olarak İndir
        </button>
      </div>

      {points.length === 0 ? (
        <p className="muted-line">Seri yok.</p>
      ) : (
        <div className="chart-pair-grid">
          <ChartPanel>
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <LineChart data={points} margin={CHART_MARGIN}>
                <Legend {...legendTop} />
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" tick={axis} tickMargin={8} minTickGap={28} />
                <YAxis yAxisId="l" tick={axis} width={42} domain={["auto", "auto"]} />
                <YAxis yAxisId="r" orientation="right" tick={axis} width={44} domain={["auto", "auto"]} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "var(--muted)" }} />
                <Line
                  yAxisId="l"
                  type="monotone"
                  dataKey="soil_moisture"
                  name={METRIC_DISPLAY.soil_moisture.label}
                  stroke="#5ee4ad"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
                <Line
                  yAxisId="r"
                  type="monotone"
                  dataKey="soil_temperature_c"
                  name={METRIC_DISPLAY.soil_temperature_c.label}
                  stroke="#d4a84b"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          <ChartPanel>
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <LineChart data={points} margin={CHART_MARGIN}>
                <Legend {...legendTop} />
                <CartesianGrid {...grid} />
                <XAxis dataKey="label" tick={axis} tickMargin={8} minTickGap={28} />
                <YAxis tick={axis} width={42} domain={["auto", "auto"]} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "var(--muted)" }} />
                {(["nitrogen", "phosphorus", "potassium"] as const).map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={METRIC_DISPLAY[key].label}
                    stroke={["#7eb8ff", "#c49bdf", "#f0a070"][i]}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>
      )}
    </div>
  );
}

function ChartPanel({ children }: { children: ReactNode }) {
  return <div className="chart-panel">{children}</div>;
}
