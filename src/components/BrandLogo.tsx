import { useId } from "react";

/** Davut yıldızı (üst üste iki eşkenar üçgen). */
export function BrandLogo({ size = 44 }: { size?: number }) {
  const uid = useId().replace(/:/g, "");
  const gFill = `ylz-dv-${uid}`;
  const gRing = `ylz-rg-${uid}`;

  const cx = 24;
  const cy = 24;
  const r = 13;
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const pt = (deg: number) => {
    const a = rad(deg - 90);
    return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
  };

  const up = `M ${pt(0)} L ${pt(120)} L ${pt(240)} Z`;
  const down = `M ${pt(60)} L ${pt(180)} L ${pt(300)} Z`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id={gFill} x1="8" y1="10" x2="40" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#e8c547" />
          <stop offset="1" stopColor="#5ee4ad" />
        </linearGradient>
        <linearGradient id={gRing} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="rgba(255,255,255,0.14)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.04)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="14" fill={`url(#${gRing})`} stroke="rgba(255,255,255,0.12)" />
      <path d={up} fill={`url(#${gFill})`} opacity={0.92} />
      <path d={down} fill={`url(#${gFill})`} opacity={0.75} />
    </svg>
  );
}
