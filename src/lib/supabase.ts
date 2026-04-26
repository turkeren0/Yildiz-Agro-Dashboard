import { createClient } from "@supabase/supabase-js";
import type { SensorRow } from "../types/sensor";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn(
    "VITE_SUPABASE_URL veya VITE_SUPABASE_ANON_KEY eksik. Proje kökünde .env dosyası oluşturun."
  );
}

export const supabase = createClient(url ?? "", key ?? "");

export async function fetchLatestSensorRows(limit = 200): Promise<SensorRow[]> {
  const { data, error } = await supabase
    .from("sensor_data")
    .select(
      [
        "id",
        "device_id",
        "received_at",
        "nitrogen",
        "phosphorus",
        "potassium",
        "soil_moisture",
        "soil_temperature_c",
        "test1",
        "test2",
        "test3",
        "gateway_id",
        "rssi",
        "snr",
        "latitude",
        "longitude",
        "altitude",
        "location_source",
        "gateway_latitude",
        "gateway_longitude",
        "gateway_altitude",
      ].join(",")
    )
    .order("received_at", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as unknown as SensorRow[];
}
