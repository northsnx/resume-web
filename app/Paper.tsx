import { useId } from "react";
import { HEIGHT, WIDTH, type Shape } from "./document";

export default function Paper({ page, photo, index, interactive = false }: { page: Shape[]; photo: string; index: number; interactive?: boolean }) {
  const clipId = useId().replace(/[^a-z0-9]/gi, "");
  return <svg className="paper" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={`เรซูเม่หน้า ${index + 1}`}>
    {page.map((s, i) => {
      switch (s.kind) {
        case "photo": {
          const radius = s.size / 2;
          return <g key={i}>
            <defs><clipPath id={clipId}>{s.shape === "square"
              ? <rect x={s.x} y={s.y} width={s.size} height={s.size} />
              : <circle cx={s.x + radius} cy={s.y + radius} r={radius} />}</clipPath></defs>
            <image href={photo} x={s.x} y={s.y} width={s.size} height={s.size} clipPath={`url(#${clipId})`} />
          </g>;
        }
        case "text": {
          const text = <text key={i} x={s.x} y={s.y} fontSize={s.size} fontWeight={s.weight} letterSpacing={s.spacing}
            fontFamily={s.face === "Thai" ? "Noto Sans Thai" : "Inter"} fill={s.color} xmlSpace="preserve">{s.value}</text>;
          return interactive && s.href ? <a key={i} href={s.href} rel="noreferrer" target="_blank">{text}</a> : text;
        }
        case "line":
          return <line key={i} x1={s.x} y1={s.y} x2={s.endX} y2={s.endY} strokeWidth={s.width} stroke={s.color} />;
        case "circle":
          return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.color}/>;
        case "path":
          return <path key={i} d={s.d} transform={`translate(${s.x} ${s.y}) scale(${s.scale})`} fill={s.stroke ? "none" : s.color}
            stroke={s.stroke ? s.color : "none"} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />;
      }
    })}
  </svg>;
}
