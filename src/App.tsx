import { useCallback, useEffect, useMemo, useState } from "react";
import { BrandLogo } from "./components/BrandLogo";
import { fetchLatestSensorRows, supabase } from "./lib/supabase";
import type { SensorRow } from "./types/sensor";
import { SensorCard } from "./components/SensorCard";
import { SensorCharts } from "./components/SensorCharts";
import { SensorMap } from "./components/SensorMap";

const POLL_MS = 12_000;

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

export default function App() {
  const [rows, setRows] = useState<SensorRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState<"connecting" | "live" | "poll" | "error">("connecting");

  const configured = Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  const refresh = useCallback(async () => {
    if (!configured) {
      setLoading(false);
      setLive("error");
      return;
    }
    try {
      const data = await fetchLatestSensorRows();
      setRows(data);
      setError(null);
      setLive((prev) => (prev === "live" ? "live" : "poll"));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      setLive("error");
    } finally {
      setLoading(false);
    }
  }, [configured]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!configured) return;

    const channel = supabase
      .channel("sensor_data_changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sensor_data" },
        () => {
          setLive("live");
          void refresh();
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setLive("live");
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setLive("poll");
        }
      });

    const id = window.setInterval(() => void refresh(), POLL_MS);

    return () => {
      window.clearInterval(id);
      void supabase.removeChannel(channel);
    };
  }, [configured, refresh]);

  const devices = useMemo(() => latestPerDevice(rows), [rows]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__inner">
          <div className="brand">
            <BrandLogo size={46} />
            <div className="brand__text">
              <h1 className="brand__title">
                <span className="hl">Yıldız</span> Tarım Sensor Ağı
              </h1>
              <p className="brand__sub">Canlı izleme</p>
            </div>
          </div>
          <StatusPill live={live} loading={loading} />
        </div>
      </header>

      <main className="app-main">
        {!configured && (
          <section className="alert alert--warn">
            <strong>.env eksik</strong>
            <p>Kök dizinde <code>VITE_SUPABASE_URL</code> ve <code>VITE_SUPABASE_ANON_KEY</code> tanımlayın.</p>
            <pre>{`VITE_SUPABASE_URL=https://…supabase.co
VITE_SUPABASE_ANON_KEY=…`}</pre>
          </section>
        )}

        {error && (
          <section className="alert alert--danger">
            <strong>Bağlantı hatası</strong>
            <p>{error}</p>
          </section>
        )}

        {!loading && !error && devices.length === 0 && configured && (
          <p className="muted-line">Ölçüm bekleniyor.</p>
        )}

        <div className="device-grid">
          {devices.map((r) => (
            <SensorCard key={r.device_id ?? `id-${r.id}`} row={r} />
          ))}
        </div>

        {rows.length > 0 && (
          <>
            <section className="section-block" aria-label="Grafikler">
              <SensorCharts rows={rows} />
            </section>
            <section className="section-block" aria-label="Harita">
              <div className="section-head">
                <h2>Harita</h2>
              </div>
              <SensorMap rows={rows} />
            </section>
          </>
        )}
      </main>

      <footer className="footer-bar">Yıldız Tarım · sensor ağı</footer>
    </div>
  );
}

function StatusPill({
  live,
  loading,
}: {
  live: "connecting" | "live" | "poll" | "error";
  loading: boolean;
}) {
  const label = loading
    ? "…"
    : live === "live"
      ? "Canlı"
      : live === "poll"
        ? "Periyodik"
        : live === "connecting"
          ? "…"
          : "Hata";

  const color =
    live === "live"
      ? "var(--accent)"
      : live === "poll"
        ? "var(--warning)"
        : live === "connecting"
          ? "var(--muted)"
          : "var(--danger)";

  return (
    <div className="status-pill" style={{ borderColor: color }}>
      <span
        className="status-pill__dot"
        style={{
          background: color,
          boxShadow: live === "live" && !loading ? `0 0 12px ${color}` : "none",
        }}
        aria-hidden
      />
      {label}
    </div>
  );
}
