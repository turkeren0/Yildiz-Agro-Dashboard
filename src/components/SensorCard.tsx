import type { ReactNode } from "react";
import { METRIC_DISPLAY, METRIC_ORDER } from "../constants/sensorFields";
import type { SensorRow } from "../types/sensor";
import { IconK, IconMoisture, IconN, IconP, IconTemp, IconTest } from "./metricIcons";

function fmt(v: number | null | undefined, suffix = ""): string {
  if (v === null || v === undefined) return "—";
  return `${v}${suffix}`;
}

function fmtTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

const metricIcon: Record<(typeof METRIC_ORDER)[number], ReactNode> = {
  soil_moisture: <IconMoisture />,
  soil_temperature_c: <IconTemp />,
  nitrogen: <IconN />,
  phosphorus: <IconP />,
  potassium: <IconK />,
  test1: <IconTest />,
  test2: <IconTest />,
  test3: <IconTest />,
};

type Props = { row: SensorRow };

export function SensorCard({ row }: Props) {
  const title = row.device_id ?? "Cihaz";

  return (
    <article className="sensor-card">
      <header className="sensor-card__head">
        <h2 className="sensor-card__title">{title}</h2>
        <time className="sensor-card__time" dateTime={row.received_at ?? undefined}>
          {fmtTime(row.received_at)}
        </time>
      </header>

      <div className="sensor-card__metrics">
        {METRIC_ORDER.map((key) => {
          const m = METRIC_DISPLAY[key];
          const raw = row[key];
          return (
            <Metric
              key={key}
              icon={metricIcon[key]}
              label={m.label}
              value={fmt(raw, m.suffix)}
            />
          );
        })}
      </div>
    </article>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="metric-cell">
      <span className="metric-cell__icon" aria-hidden>
        {icon}
      </span>
      <div className="metric-cell__body">
        <div className="metric-cell__label">{label}</div>
        <div className="metric-cell__value">{value}</div>
      </div>
    </div>
  );
}
