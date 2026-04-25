/**
 * TTN uplink decoded_payload alan adları sabit; Edge Function bunları
 * public.sensor_data sütunlarına bire bir yazar.
 */
export const DECODED_PAYLOAD_KEYS = [
  "nitrogen",
  "phosphorus",
  "potassium",
  "soil_moisture",
  "soil_temperature_c",
] as const;

export type DecodedPayloadKey = (typeof DECODED_PAYLOAD_KEYS)[number];

/** Kart ve tabloda gösterim: Türkçe etiket + birim (sabit şema). */
export const METRIC_DISPLAY: Record<
  "soil_moisture" | "soil_temperature_c" | "nitrogen" | "phosphorus" | "potassium",
  { label: string; shortLabel: string; suffix: string; payloadKey: DecodedPayloadKey }
> = {
  soil_moisture: {
    label: "Toprak nemi",
    shortLabel: "Nem",
    suffix: "%",
    payloadKey: "soil_moisture",
  },
  soil_temperature_c: {
    label: "Toprak sıcaklığı",
    shortLabel: "°C",
    suffix: " °C",
    payloadKey: "soil_temperature_c",
  },
  nitrogen: {
    label: "Azot (N)",
    shortLabel: "N",
    suffix: "",
    payloadKey: "nitrogen",
  },
  phosphorus: {
    label: "Fosfor (P)",
    shortLabel: "P",
    suffix: "",
    payloadKey: "phosphorus",
  },
  potassium: {
    label: "Potasyum (K)",
    shortLabel: "K",
    suffix: "",
    payloadKey: "potassium",
  },
} as const;

export const METRIC_ORDER = [
  "soil_moisture",
  "soil_temperature_c",
  "nitrogen",
  "phosphorus",
  "potassium",
] as const satisfies readonly (keyof typeof METRIC_DISPLAY)[];
