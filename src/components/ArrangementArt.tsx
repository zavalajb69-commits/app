// Ilustraciones vectoriales de los arreglos (sin fotos). Cada arreglo se describe con `Art` en el catálogo.
import type { ReactNode } from "react";

export type FlowerKind = "rose" | "sunflower" | "tulip" | "gerbera" | "lily" | "filler";
export type Art = {
  container: "wrap" | "box" | "vase" | "pot" | "stand" | "orchid";
  paper?: string; // color del papel, caja o maceta
  flowers: { kind: FlowerKind; color: string; count: number }[];
  extras?: ("balloon" | "chocolates" | "ribbon")[];
  dome?: { cy: number; rx: number; ry: number; size: number };
};

// Aclara (+) u oscurece (−) un color hexadecimal.
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

const LEAF = "#3f7d3a";

function Rose({ c }: { c: string }) {
  const d = shade(c, -0.35);
  return (
    <g>
      <circle r={22} fill={c} />
      <circle r={22} fill="none" stroke={d} strokeWidth={1.5} opacity={0.5} />
      <path d="M0,0 m-3,0 a3,3 0 1,1 6,0 a6,6 0 1,1 -12,0 a9,9 0 1,1 18,0 a13,13 0 1,1 -26,1" fill="none" stroke={d} strokeWidth={2.4} strokeLinecap="round" />
      <ellipse cx={-7} cy={-9} rx={6} ry={3} fill="#fff" opacity={0.25} transform="rotate(-30)" />
    </g>
  );
}

function Sunflower() {
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse key={i} cy={-22} rx={7} ry={17} fill={i % 2 ? "#f59e0b" : "#fbbf24"} transform={`rotate(${i * 22.5})`} />
      ))}
      <circle r={15} fill="#5b3a1a" />
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={i} cx={Math.cos(i * 2.4) * Math.sqrt(i) * 3.6} cy={Math.sin(i * 2.4) * Math.sqrt(i) * 3.6} r={1.6} fill="#2e1a08" />
      ))}
    </g>
  );
}

function Tulip({ c }: { c: string }) {
  const d = shade(c, -0.3);
  return (
    <g>
      <path d="M-15,-8 Q-17,16 0,19 Q17,16 15,-8 L8,2 L0,-14 L-8,2 Z" fill={c} />
      <path d="M0,-14 L-8,2 M0,-14 L8,2" stroke={d} strokeWidth={1.5} fill="none" />
      <path d="M-11,0 Q-10,12 -2,15" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
}

function Gerbera({ c }: { c: string }) {
  return (
    <g>
      {Array.from({ length: 22 }, (_, i) => (
        <ellipse key={i} cy={-15} rx={3.6} ry={12} fill={i % 2 ? c : shade(c, 0.15)} transform={`rotate(${i * (360 / 22)})`} />
      ))}
      <circle r={8} fill={shade(c, -0.55)} />
      <circle r={4} fill="#fde68a" opacity={0.8} />
    </g>
  );
}

function Lily({ c }: { c: string }) {
  return (
    <g>
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d="M0,0 Q10,-15 0,-32 Q-10,-15 0,0" fill={c} stroke="#d6d3d1" strokeWidth={1} transform={`rotate(${i * 60 + (i % 2) * 8})`} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 60 + 30})`}>
          <line y2={-14} stroke="#84cc16" strokeWidth={1.2} />
          <ellipse cy={-15} rx={1.6} ry={3} fill="#b45309" />
        </g>
      ))}
      <circle r={3} fill="#bef264" />
    </g>
  );
}

function Filler({ c }: { c: string }) {
  return (
    <g>
      {[[0, 0], [7, -5], [-6, -6], [-8, 5], [6, 7], [0, -11], [12, 2], [-12, -1]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.2} fill={c} />
      ))}
    </g>
  );
}

function Flower({ kind, c }: { kind: FlowerKind; c: string }) {
  if (kind === "rose") return <Rose c={c} />;
  if (kind === "sunflower") return <Sunflower />;
  if (kind === "tulip") return <Tulip c={c} />;
  if (kind === "gerbera") return <Gerbera c={c} />;
  if (kind === "lily") return <Lily c={c} />;
  return <Filler c={c} />;
}

// Reparte las flores en forma de domo con una espiral (filotaxis), las de abajo se dibujan al frente.
function dome(art: Art, cx: number, cy: number, rx: number, ry: number, size: number) {
  const list: { kind: FlowerKind; color: string }[] = [];
  const queues = art.flowers.map((f) => ({ ...f, left: f.count }));
  while (queues.some((q) => q.left > 0)) {
    for (const q of queues) if (q.left-- > 0) list.push({ kind: q.kind, color: q.color });
  }
  const n = list.length;
  const pts = list.map((f, i) => {
    const t = Math.sqrt((i + 0.5) / n);
    const a = i * 2.39996;
    return { ...f, x: cx + rx * t * Math.cos(a), y: cy + ry * t * Math.sin(a) };
  });
  return pts.sort((a, b) => (a.kind === "filler" ? -1 : b.kind === "filler" ? 1 : a.y - b.y)).map((p, i) => (
    <g key={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.kind === "filler" ? size * 1.1 : size})`}>
      <Flower kind={p.kind} c={p.color} />
    </g>
  ));
}

function leaves(cx: number, cy: number, rx: number, ry: number, count = 9) {
  return Array.from({ length: count }, (_, i) => {
    const a = Math.PI + (i / (count - 1)) * Math.PI; // de izquierda a derecha por arriba
    const x = cx + Math.cos(a) * rx * 1.05;
    const y = cy + Math.sin(a) * ry * 0.95 + 10;
    const deg = (a * 180) / Math.PI + 90;
    return <ellipse key={i} cx={x} cy={y} rx={10} ry={26} fill={i % 2 ? LEAF : "#4d9147"} transform={`rotate(${deg} ${x} ${y})`} />;
  });
}

function Balloon() {
  return (
    <g>
      <path d="M318,128 Q300,190 262,236" stroke="#78716c" strokeWidth={1.5} fill="none" />
      <path d="M318,40 C286,40 278,70 286,90 C296,112 318,124 318,128 C318,124 340,112 350,90 C358,70 350,40 318,40 Z" fill="#ef4444" />
      <ellipse cx={304} cy={66} rx={7} ry={12} fill="#fff" opacity={0.4} transform="rotate(-25 304 66)" />
    </g>
  );
}

function Chocolates() {
  return (
    <g transform="translate(292 318)">
      <rect width={64} height={40} rx={6} fill="#7c2d12" />
      <rect y={14} width={64} height={8} fill="#fbbf24" />
      <rect x={28} width={8} height={40} fill="#fbbf24" />
      <circle cx={32} cy={2} r={7} fill="#fbbf24" />
    </g>
  );
}

export default function ArrangementArt({ art, title, className }: { art: Art; title: string; className?: string }) {
  const paper = art.paper ?? "#d6b48a";
  const d = art.dome ?? { cy: 170, rx: 95, ry: 70, size: 1 };
  let back: ReactNode = null;
  let front: ReactNode = null;
  let stems: ReactNode = null;
  let flowers: ReactNode = dome(art, 200, d.cy, d.rx, d.ry, d.size);
  let greens: ReactNode = leaves(200, d.cy, d.rx, d.ry);

  if (art.container === "wrap") {
    back = <path d="M70,150 L200,250 L330,150 L300,110 L200,200 L100,110 Z" fill={shade(paper, 0.25)} />;
    front = (
      <g>
        <path d="M110,215 L290,215 L238,372 L162,372 Z" fill={paper} />
        <path d="M110,215 L200,250 L290,215" fill="none" stroke={shade(paper, -0.15)} strokeWidth={2} />
        <path d="M150,215 L180,372 M250,215 L220,372" stroke={shade(paper, -0.12)} strokeWidth={1.5} />
        <ellipse cx={200} cy={318} rx={44} ry={9} fill="#e11d48" />
        <path d="M200,318 C178,296 160,306 172,322 C180,332 196,322 200,318 C204,322 220,332 228,322 C240,306 222,296 200,318 Z" fill="#be123c" />
        <path d="M196,322 L184,350 M204,322 L216,350" stroke="#be123c" strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  } else if (art.container === "box") {
    back = <ellipse cx={200} cy={238} rx={112} ry={30} fill={shade(paper, 0.15)} />;
    front = (
      <g>
        <path d="M88,238 L88,350 A112,30 0 0,0 312,350 L312,238 A112,30 0 0,1 88,238 Z" fill={paper} />
        <path d="M88,300 A112,30 0 0,0 312,300" fill="none" stroke="#fbbf24" strokeWidth={10} />
        <ellipse cx={200} cy={238} rx={112} ry={30} fill="none" stroke={shade(paper, 0.25)} strokeWidth={3} />
      </g>
    );
    greens = null;
  } else if (art.container === "vase") {
    stems = Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${160 + i * 10},360 Q${165 + i * 9},280 ${120 + i * 20},${d.cy + 20}`} stroke="#4d7c0f" strokeWidth={3} fill="none" />
    ));
    front = (
      <g>
        <path d="M150,250 L250,250 L240,370 L160,370 Z" fill="#e0f2fe" opacity={0.45} stroke="#bae6fd" strokeWidth={3} />
        <path d="M153,290 L247,290" stroke="#7dd3fc" strokeWidth={2} opacity={0.8} />
        <path d="M165,262 L170,360" stroke="#fff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
      </g>
    );
    greens = leaves(200, d.cy, d.rx * 0.9, d.ry, 7);
  } else if (art.container === "pot") {
    front = (
      <g>
        <path d="M120,255 L280,255 L260,370 L140,370 Z" fill={paper} />
        <rect x={112} y={242} width={176} height={22} rx={6} fill={shade(paper, -0.12)} />
        <path d="M138,300 Q200,320 262,300" stroke={shade(paper, -0.2)} strokeWidth={3} fill="none" />
      </g>
    );
  } else if (art.container === "stand") {
    back = (
      <g stroke="#57534e" strokeWidth={6} strokeLinecap="round">
        <line x1={200} y1={250} x2={150} y2={385} />
        <line x1={200} y1={250} x2={250} y2={385} />
        <line x1={200} y1={250} x2={200} y2={385} />
      </g>
    );
    front = (
      <g>
        <path d="M130,236 L270,236 L250,272 L150,272 Z" fill="#a16207" />
        <path d="M140,248 L260,248 M146,260 L254,260" stroke="#ca8a04" strokeWidth={3} />
        <path d="M160,240 Q200,262 240,240 L236,300 L200,282 L164,300 Z" fill="#fafaf9" stroke="#d6d3d1" />
      </g>
    );
  } else if (art.container === "orchid") {
    const blooms = [[150, 92], [185, 76], [222, 78], [256, 96], [284, 124], [302, 158]];
    stems = (
      <g fill="none" strokeLinecap="round">
        <path d="M198,262 C192,170 140,120 150,92 Q225,42 302,158" stroke="#57534e" strokeWidth={4} />
        <path d="M206,262 C212,214 236,206 246,212" stroke="#57534e" strokeWidth={3} />
        <ellipse cx={252} cy={210} rx={7} ry={5} fill="#d9f99d" />
        <ellipse cx={168} cy={238} rx={46} ry={16} fill="#3f7d3a" transform="rotate(-18 168 238)" />
        <ellipse cx={236} cy={240} rx={46} ry={16} fill="#4d9147" transform="rotate(16 236 240)" />
      </g>
    );
    flowers = blooms.map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${1 - i * 0.03})`}>
        {[0, 72, 144, 216, 288].map((r) => (
          <ellipse key={r} cy={-14} rx={11} ry={16} fill={art.flowers[0]?.color ?? "#e879f9"} transform={`rotate(${r})`} />
        ))}
        <ellipse cy={6} rx={7} ry={9} fill="#a21caf" />
        <circle r={4} fill="#fde68a" />
      </g>
    ));
    greens = null;
    front = (
      <g>
        <path d="M128,258 L272,258 L256,370 L144,370 Z" fill={paper} />
        <rect x={120} y={246} width={160} height={20} rx={6} fill={shade(paper, -0.1)} />
      </g>
    );
  }

  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={title} className={className}>
      <ellipse cx={200} cy={378} rx={120} ry={10} fill="#000" opacity={0.08} />
      {art.extras?.includes("balloon") && <Balloon />}
      {back}
      {stems}
      {greens}
      {flowers}
      {front}
      {art.extras?.includes("chocolates") && <Chocolates />}
    </svg>
  );
}
