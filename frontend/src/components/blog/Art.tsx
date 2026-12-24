import { useMemo } from "react";

/** Seni generatif deterministik: seed yang sama selalu menghasilkan gambar yang sama. */
function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const palettes: string[][] = [
  ["#0f172a", "#1e3a8a", "#38bdf8", "#fde68a", "#f97316"],
  ["#1c1917", "#9a3412", "#fb923c", "#fef3c7", "#14b8a6"],
  ["#052e16", "#15803d", "#86efac", "#fefce8", "#f43f5e"],
  ["#2e1065", "#7c3aed", "#f0abfc", "#fef9c3", "#22d3ee"],
  ["#111827", "#be123c", "#fda4af", "#ffe4e6", "#fbbf24"],
  ["#082f49", "#0e7490", "#67e8f9", "#ecfeff", "#f59e0b"],
  ["#422006", "#ca8a04", "#fde047", "#fffbeb", "#6366f1"],
  ["#1e1b4b", "#4338ca", "#a5b4fc", "#fae8ff", "#fb7185"],
];

export function Art({ seed }: { seed: number }) {
  const g = useMemo(() => {
    const r = rng(seed + 7);
    const pal = palettes[Math.floor(r() * palettes.length)];
    const kind = Math.floor(r() * 5);
    const sh: React.ReactNode[] = [];
    const pick = () => pal[1 + Math.floor(r() * 4)];
    if (kind === 0) { // matahari + bukit berlapis
      sh.push(<circle key="s" cx={200 + r() * 400} cy={140 + r() * 80} r={70 + r() * 60} fill={pal[3]} opacity=".95" />);
      for (let i = 0; i < 4; i++) {
        const y = 250 + i * 55, a = 30 + r() * 50, p = 120 + r() * 200;
        let d = `M0 ${y}`;
        for (let x = 0; x <= 800; x += 40) d += ` L${x} ${y - Math.sin(x / p + r() * 2) * a}`;
        sh.push(<path key={i} d={`${d} L800 500 L0 500Z`} fill={pal[i === 3 ? 0 : 1 + (i % 3)]} opacity={0.55 + i * 0.15} />);
      }
    } else if (kind === 1) { // lingkaran bertumpuk
      for (let i = 0; i < 9; i++) sh.push(<circle key={i} cx={r() * 800} cy={r() * 500} r={40 + r() * 150} fill={pick()} opacity={0.35 + r() * 0.5} />);
    } else if (kind === 2) { // blok geometris
      for (let i = 0; i < 14; i++) { const w = 60 + r() * 220, h = 60 + r() * 200; sh.push(<rect key={i} x={r() * 800 - 40} y={r() * 500 - 40} width={w} height={h} rx={r() > 0.6 ? w / 2 : 4} fill={pick()} opacity={0.5 + r() * 0.5} />); }
    } else if (kind === 3) { // garis mengalir
      for (let i = 0; i < 16; i++) {
        const y = 20 + i * 30, a = 20 + r() * 50, f = 60 + r() * 120, ph = r() * 6;
        let d = `M0 ${y}`;
        for (let x = 0; x <= 800; x += 20) d += ` L${x} ${y + Math.sin(x / f + ph) * a}`;
        sh.push(<path key={i} d={d} stroke={pal[2 + (i % 3)]} strokeWidth={3 + r() * 6} fill="none" opacity={0.7} strokeLinecap="round" />);
      }
    } else { // busur konsentris
      const cx = r() * 800, cy = 200 + r() * 300;
      for (let i = 9; i > 0; i--) sh.push(<circle key={i} cx={cx} cy={cy} r={i * 50} fill={pal[(i % 4) + 1]} opacity={0.85} />);
    }
    return { pal, sh, angle: Math.floor(r() * 360) };
  }, [seed]);
  const id = `g${seed}`;
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs><linearGradient id={id} gradientTransform={`rotate(${g.angle} .5 .5)`}><stop offset="0" stopColor={g.pal[0]} /><stop offset="1" stopColor={g.pal[1]} /></linearGradient></defs>
      <rect width="800" height="500" fill={`url(#${id})`} />
      {g.sh}
    </svg>
  );
}
