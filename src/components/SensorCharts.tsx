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

const axis = { fill: "#5b7569", stroke: "none", fontSize: 13, fontWeight: 400 };
const grid = { stroke: "#e2e8e5", strokeDasharray: "3 6" as const };
const tooltipStyle = {
  background: "#ffffff",
  border: "1px solid #d1e0d8",
  borderRadius: 8,
  color: "#1a231f",
  fontSize: 13,
  boxShadow: "0 8px 24px rgba(0,0,0,0.08)"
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
  timestamp: number;
  message1: number | null;
  message2: number | null;
  message3: number | null;
  message4: number | null;
  message5: number | null;
  message6: number | null;
  message7: number | null;
  message8: number | null;
  isGap?: boolean;
};

const dateFormatter = (tick: any) => {
  if (!tick) return "";
  const d = new Date(Number(tick));
  if (isNaN(d.getTime())) return "";
  return d.toLocaleString("tr-TR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function deviceIdsFromRows(rows: SensorRow[]): string[] {
  const s = new Set<string>();
  for (const r of rows) {
    if (r.device_id) s.add(r.device_id);
  }
  return [...s].sort();
}

function rowsToPoints(rows: SensorRow[], deviceId: string): Point[] {
  const sixHoursAgo = Date.now() - 6 * 60 * 60 * 1000;

  const sorted = rows
    .filter((r) => r.device_id === deviceId && r.received_at && new Date(r.received_at).getTime() >= sixHoursAgo)
    .sort((a, b) => +new Date(a.received_at!) - +new Date(b.received_at!));

  let pts: Point[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const r = sorted[i];
    const d = new Date(r.received_at!);

    if (i > 0) {
      const prevD = new Date(sorted[i - 1].received_at!);
      if (d.getTime() - prevD.getTime() > 30 * 60 * 1000) {
        pts.push({
          label: "",
          timestamp: prevD.getTime() + 1,
          message1: null,
          message2: null,
          message3: null,
          message4: null,
          message5: null,
          message6: null,
          message7: null,
          message8: null,
          isGap: true,
        });
      }
    }

    pts.push({
      label: dateFormatter(d.getTime()),
      timestamp: d.getTime(),
      message1: r.message1,
      message2: r.message2,
      message3: r.message3,
      message4: r.message4,
      message5: r.message5,
      message6: r.message6,
      message7: r.message7,
      message8: r.message8,
    });
  }

  if (pts.length > 96) {
    pts = pts.filter((p, i) => i % 2 === 0 || p.isGap);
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
      "Hava Sıcaklığı (°C)": r.message1,
      "Bağıl Nem (%)": r.message2,
      "Toprak Nemi (%)": r.message3,
      "Azot (N) ppm": r.message4,
      "Fosfor (P) ppm": r.message5,
      "Potasyum (K) ppm": r.message6,
      "pH": r.message7,
      "İletkenlik (dS/m)": r.message8,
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
          className="ui-button ui-button--accent"
          style={{ marginLeft: "auto" }}
        >
          ⬇ Excel'e Aktar
        </button>
      </div>

      {points.length === 0 ? (
        <p className="muted-line">Seri yok.</p>
      ) : (
        <div className="chart-pair-grid">
          {/* 1. Grafik: Hava Sıcaklığı */}
          <ChartPanel>
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <LineChart data={points} margin={CHART_MARGIN}>
                <Legend {...legendTop} />
                <CartesianGrid {...grid} />
                <XAxis 
                  dataKey="timestamp" 
                  type="number" 
                  scale="time" 
                  domain={["dataMin", "dataMax"]} 
                  tickFormatter={dateFormatter} 
                  tick={axis} 
                  tickMargin={8} 
                  minTickGap={28} 
                />
                <YAxis tick={axis} width={42} domain={["auto", "auto"]} />
                <Tooltip 
                  contentStyle={tooltipStyle} 
                  labelStyle={{ color: "var(--muted)" }} 
                  labelFormatter={dateFormatter}
                />
                {(["message1"] as const).map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={METRIC_DISPLAY[key].label}
                    stroke="#c2952b"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 2. Grafik: Bağıl Nem, Toprak Nemi */}
          <ChartPanel>
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <LineChart data={points} margin={CHART_MARGIN}>
                <Legend {...legendTop} />
                <CartesianGrid {...grid} />
                <XAxis 
                  dataKey="timestamp" 
                  type="number" 
                  scale="time" 
                  domain={["dataMin", "dataMax"]} 
                  tickFormatter={dateFormatter} 
                  tick={axis} 
                  tickMargin={8} 
                  minTickGap={28} 
                />
                <YAxis tick={axis} width={42} domain={["auto", "auto"]} />
                <Tooltip 
                  contentStyle={tooltipStyle} 
                  labelStyle={{ color: "var(--muted)" }} 
                  labelFormatter={dateFormatter}
                />
                {(["message2", "message3"] as const).map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={METRIC_DISPLAY[key].label}
                    stroke={["#3b82f6", "#11a26d"][i]}
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 3. Grafik: Toprak Element Değerleri (N, P, K) */}
          <ChartPanel>
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <LineChart data={points} margin={CHART_MARGIN}>
                <Legend {...legendTop} />
                <CartesianGrid {...grid} />
                <XAxis 
                  dataKey="timestamp" 
                  type="number" 
                  scale="time" 
                  domain={["dataMin", "dataMax"]} 
                  tickFormatter={dateFormatter} 
                  tick={axis} 
                  tickMargin={8} 
                  minTickGap={28} 
                />
                <YAxis tick={axis} width={42} domain={["auto", "auto"]} />
                <Tooltip 
                  contentStyle={tooltipStyle} 
                  labelStyle={{ color: "var(--muted)" }} 
                  labelFormatter={dateFormatter}
                />
                {(["message4", "message5", "message6"] as const).map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={METRIC_DISPLAY[key].label}
                    stroke={["#2563eb", "#9333ea", "#ea580c"][i]}
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartPanel>

          {/* 4. Grafik: pH ve İletkenlik */}
          <ChartPanel>
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <LineChart data={points} margin={CHART_MARGIN}>
                <Legend {...legendTop} />
                <CartesianGrid {...grid} />
                <XAxis 
                  dataKey="timestamp" 
                  type="number" 
                  scale="time" 
                  domain={["dataMin", "dataMax"]} 
                  tickFormatter={dateFormatter} 
                  tick={axis} 
                  tickMargin={8} 
                  minTickGap={28} 
                />
                <YAxis tick={axis} width={42} domain={["auto", "auto"]} />
                <Tooltip 
                  contentStyle={tooltipStyle} 
                  labelStyle={{ color: "var(--muted)" }} 
                  labelFormatter={dateFormatter}
                />
                {(["message7", "message8"] as const).map((key, i) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={METRIC_DISPLAY[key].label}
                    stroke={["#ec4899", "#8b5cf6"][i]}
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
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
