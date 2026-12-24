import clsx from "clsx";

const C = ["var(--l1)", "var(--l2)", "var(--l3)", "var(--l4)", "var(--l5)", "var(--l6)"];

/**
 * Hero artwork: lines arrive from the right, turn a corner and run down behind the product window.
 * Drawn in real pixels, so the curves keep their shape at every width.
 */
export function HeroLines({ className, small }: { className?: string; small?: boolean }) {
  const gap = small ? 21 : 36, w = small ? 8 : 13, r = small ? 26 : 40;
  const stops: [along: number, down?: number][] = [[210, 250], [96], [300, 330], [150], [250, 150]];
  return (
    <svg className={clsx("overflow-visible", className)} aria-hidden>
      <style>{`
        .hl{stroke-dasharray:1;stroke-dashoffset:1;animation:hl 1.5s cubic-bezier(.5,0,.1,1) forwards}
        .hs{opacity:0;animation:hs .3s ease-out forwards}
        .bead{opacity:0;animation:hs .01s 1.7s forwards}
        @keyframes hl{to{stroke-dashoffset:0}} @keyframes hs{to{opacity:1}}
        @media (prefers-reduced-motion:reduce){.hl{stroke-dashoffset:0;animation:none}.hs{opacity:1;animation:none}.bead{display:none}}
      `}</style>
      {[0, 1, 2, 4, 3].map((c, i) => {
        const x = w + i * gap, y = w + i * gap, R = r + (4 - i) * gap * 0.5;
        const d = `M1600 ${y}H${x + R}Q${x} ${y} ${x} ${y + R}V1000`;
        const [along, down] = stops[i];
        const dots = [[x + (small ? along * 0.55 : along) + R, y], ...(down && !small ? [[x, y + R + down]] : [])];
        return (
          <g key={c}>
            <path d={d} pathLength={1} className="hl" style={{ animationDelay: `${i * 0.09}s` }} fill="none" stroke={C[c]} strokeWidth={w} />
            {dots.map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r={w} className="hs" style={{ animationDelay: `${0.8 + i * 0.09 + k * 0.25}s` }} fill="var(--bg)" stroke={C[c]} strokeWidth={w * 0.55} />)}
            <circle r={w * 0.33} className="bead" fill="#fff"><animateMotion dur={`${9 + i * 1.3}s`} begin={`${1.7 + i * 0.6}s`} repeatCount="indefinite" path={d} /></circle>
          </g>
        );
      })}
    </svg>
  );
}

/** Covers for articles, drawn from a seed so each one is different but related. */
export function CoverArt({ seed, className }: { seed: number; className?: string }) {
  const n = 3 + (seed % 2);
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={clsx("block w-full bg-sunken", className)} aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const c = C[(seed + i * 2) % 6];
        const y = 48 + i * 42 + (seed % 3) * 6, bend = 90 + ((seed * 53 + i * 61) % 170), up = (seed + i) % 2 ? -1 : 1, rise = 34 + ((seed * 17 + i * 23) % 46);
        const y2 = Math.max(30, Math.min(210, y + up * rise)), rise2 = Math.abs(y2 - y);
        return <g key={i}><path d={`M-10 ${y}H${bend}L${bend + rise2} ${y2}H410`} fill="none" stroke={c} strokeWidth="11" strokeLinejoin="round" /><circle cx={bend - 36} cy={y} r="10" fill="var(--sunken)" stroke={c} strokeWidth="6" /><circle cx={bend + rise2 + 58} cy={y2} r="10" fill={i === seed % n ? c : "var(--sunken)"} stroke={c} strokeWidth="6" /></g>;
      })}
    </svg>
  );
}
