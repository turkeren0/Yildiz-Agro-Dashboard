import type { SVGProps } from "react";

const S = (p: SVGProps<SVGSVGElement>) => ({
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
  ...p,
});

export function IconMoisture(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...S(props)}>
      <path d="M12 3.5c-3 4.5-6 7.8-6 11.5a6 6 0 1 0 12 0c0-3.7-3-7-6-11.5z" />
    </svg>
  );
}

export function IconTemp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...S(props)}>
      <path d="M10 13.5V5a2 2 0 1 1 4 0v8.5" />
      <path d="M10 13.5a3.5 3.5 0 1 0 4 0" />
    </svg>
  );
}

/** Filiz — azot (büyüme). */
export function IconN(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...S(props)}>
      <path d="M12 20v-5M12 9c-2.5 2-4 4.5-4 8M12 9c2.5 2 4 4.5 4 8M8 13h8" />
    </svg>
  );
}

/** Tomurcuk — fosfor. */
export function IconP(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...S(props)}>
      <path d="M12 20V11M8 11c0-2.2 1.8-4 4-4s4 1.8 4 4" />
    </svg>
  );
}

/** Katmanlı toprak — potasyum. */
export function IconK(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...S(props)}>
      <path d="M5 16h14M7 12h10M9 8h6" />
    </svg>
  );
}

export function IconTest(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...S(props)}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
    </svg>
  );
}
