/**
 * TTN uplink decoded_payload alan adları sabit; Edge Function bunları
 * public.sensor_data sütunlarına bire bir yazar.
 */
export const DECODED_PAYLOAD_KEYS = [
  "message1",
  "message2",
  "message3",
  "message4",
  "message5",
  "message6",
  "message7",
  "message8",
] as const;

export type DecodedPayloadKey = (typeof DECODED_PAYLOAD_KEYS)[number];

/** Kart ve tabloda gösterim: Türkçe etiket + birim (sabit şema). */
export const METRIC_DISPLAY: Record<
  "message1" | "message2" | "message3" | "message4" | "message5" | "message6" | "message7" | "message8",
  { label: string; shortLabel: string; suffix: string; payloadKey: DecodedPayloadKey }
> = {
  message1: {
    label: "Hava Sıcaklığı",
    shortLabel: "H.Sıcaklık",
    suffix: " °C",
    payloadKey: "message1",
  },
  message2: {
    label: "Bağıl Nem",
    shortLabel: "B.Nem",
    suffix: "%",
    payloadKey: "message2",
  },
  message3: {
    label: "Toprak Nemi",
    shortLabel: "T.Nem",
    suffix: "%",
    payloadKey: "message3",
  },
  message4: {
    label: "Azot (N)",
    shortLabel: "N",
    suffix: " ppm",
    payloadKey: "message4",
  },
  message5: {
    label: "Fosfor (P)",
    shortLabel: "P",
    suffix: " ppm",
    payloadKey: "message5",
  },
  message6: {
    label: "Potasyum (K)",
    shortLabel: "K",
    suffix: " ppm",
    payloadKey: "message6",
  },
  message7: {
    label: "pH",
    shortLabel: "pH",
    suffix: "",
    payloadKey: "message7",
  },
  message8: {
    label: "İletkenlik (EC)",
    shortLabel: "EC",
    suffix: " dS/m",
    payloadKey: "message8",
  },
} as const;

export const METRIC_ORDER = [
  "message1",
  "message2",
  "message3",
  "message4",
  "message5",
  "message6",
  "message7",
  "message8",
] as const satisfies readonly (keyof typeof METRIC_DISPLAY)[];
