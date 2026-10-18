import { useId } from "react";

/**
 * Original, theme-aware SVG illustrations used wherever a page needs a
 * picture. They replaced dead external placeholder images
 * (lh3.googleusercontent.com/aida-public/... - leftover Stitch design-export
 * preview URLs that return 403) and are drawn from this site's own colour
 * tokens, so every variant follows light/dark mode with no extra assets, no
 * licensing questions and no network request.
 *
 * Why the art fills its frame: the drawing is 700x394, but it is shown in
 * wide, square and tall boxes. With the default `meet` scaling a tall box got
 * the drawing in its middle and bare bands above and below - the "empty box"
 * look. `slice` scales the drawing to cover the box instead, and every
 * variant keeps its subject inside the central column (x 190-510) so the
 * crop in a portrait box still shows the whole subject. The background and
 * the decoration run edge to edge.
 *
 * Illustrations carry no text, numbers or claims - they are pictures, not
 * data. Each one has a meaning that matches where it is used:
 * - "planes"  overlapping architectural planes over a blueprint grid
 * - "tower"   a skyline with a stacked central tower
 * - "network" connected nodes around a hub
 * - "browser" a web page being built (web development)
 * - "brand"   swatches, a type specimen and a grid (editorial design)
 * - "path"    a stepped route up to a goal (coaching / learning)
 * - "growth"  rising bars with a trend line and a target (strategy)
 */

export type ArtVariant =
  | "planes"
  | "tower"
  | "network"
  | "browser"
  | "brand"
  | "path"
  | "growth";

const W = 700;
const H = 394;

/** Colour of a theme token with optional alpha, usable in gradient stops. */
const token = (name: string, alpha = 1) => `rgb(var(--color-${name}) / ${alpha})`;

function Backdrop({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: token("surface-container-lowest") }} />
          <stop offset="0.55" style={{ stopColor: token("surface-container-low") }} />
          <stop offset="1" style={{ stopColor: token("surface-container-high") }} />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" style={{ stopColor: token("primary", 0.22) }} />
          <stop offset="1" style={{ stopColor: token("primary", 0) }} />
        </radialGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: token("primary", 0) }} />
          <stop offset="1" style={{ stopColor: token("primary", 0.16) }} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-bg)`} />
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      {/* Blueprint grid, edge to edge */}
      <g className="stroke-outline-variant" strokeWidth="0.6" opacity="0.35">
        {Array.from({ length: 15 }, (_, i) => (
          <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2={H} />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 50} x2={W} y2={i * 50} />
        ))}
      </g>
      {/* Soft shapes so the corners are never bare */}
      <circle cx="40" cy="40" r="90" className="fill-primary" opacity="0.07" />
      <circle cx="670" cy="360" r="120" className="fill-accent" opacity="0.08" />
      <circle cx="660" cy="30" r="46" className="fill-primary-container" opacity="0.08" />
      <rect y="280" width={W} height="114" fill={`url(#${id}-fade)`} />
    </>
  );
}

function PlanesArt() {
  return (
    <>
      <rect x="170" y="100" width="250" height="250" rx="6" className="fill-primary-container" opacity="0.92" />
      <rect x="270" y="160" width="270" height="180" rx="6" className="fill-primary" opacity="0.95" />
      <rect x="320" y="52" width="170" height="130" rx="6" className="fill-accent" opacity="0.9" />
      <rect x="210" y="320" width="300" height="14" rx="7" className="fill-primary" opacity="0.25" />
      <g className="stroke-on-primary" strokeWidth="1.2" opacity="0.4">
        <line x1="310" y1="160" x2="310" y2="340" />
        <line x1="400" y1="160" x2="400" y2="340" />
        <line x1="270" y1="230" x2="540" y2="230" />
        <line x1="270" y1="285" x2="540" y2="285" />
      </g>
      {/* Dimension marks, like a drawing being measured */}
      <g className="stroke-primary" strokeWidth="1.4" opacity="0.55">
        <line x1="170" y1="372" x2="540" y2="372" />
        <line x1="170" y1="364" x2="170" y2="380" />
        <line x1="540" y1="364" x2="540" y2="380" />
        <line x1="150" y1="100" x2="150" y2="350" />
        <line x1="142" y1="100" x2="158" y2="100" />
        <line x1="142" y1="350" x2="158" y2="350" />
      </g>
      <circle cx="505" cy="85" r="10" className="fill-on-primary" opacity="0.85" />
      <circle cx="200" cy="60" r="7" className="fill-accent" opacity="0.8" />
      <circle cx="560" cy="300" r="9" className="fill-primary-container" opacity="0.7" />
    </>
  );
}

function TowerArt() {
  const skyline = [
    [0, 250], [40, 200], [80, 270], [120, 190], [150, 240], [560, 220],
    [600, 180], [640, 245], [670, 205],
  ];
  return (
    <>
      <g className="fill-primary-container" opacity="0.35">
        {skyline.map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="38" height={H - y} rx="2" />
        ))}
      </g>
      <circle cx="470" cy="90" r="34" className="fill-accent" opacity="0.9" />
      <rect x="215" y="262" width="270" height="132" rx="3" className="fill-primary-container" opacity="0.95" />
      <rect x="245" y="160" width="210" height="112" rx="3" className="fill-primary" opacity="0.96" />
      <rect x="278" y="76" width="144" height="94" rx="3" className="fill-accent" opacity="0.92" />
      <rect x="338" y="30" width="24" height="52" rx="2" className="fill-primary" opacity="0.9" />
      {/* Windows */}
      <g className="fill-on-primary" opacity="0.55">
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 6 }, (_, c) => (
            <rect key={`a${r}${c}`} x={262 + c * 32} y={176 + r * 22} width="16" height="10" rx="1.5" />
          )),
        )}
        {Array.from({ length: 3 }, (_, r) =>
          Array.from({ length: 4 }, (_, c) => (
            <rect key={`b${r}${c}`} x={296 + c * 28} y={92 + r * 22} width="14" height="9" rx="1.5" />
          )),
        )}
        {Array.from({ length: 4 }, (_, r) =>
          Array.from({ length: 8 }, (_, c) => (
            <rect key={`c${r}${c}`} x={232 + c * 32} y={280 + r * 24} width="16" height="10" rx="1.5" />
          )),
        )}
      </g>
    </>
  );
}

function NetworkArt() {
  const nodes = [
    { x: 350, y: 197, r: 30, hub: true },
    { x: 215, y: 110, r: 15 }, { x: 350, y: 52, r: 13 }, { x: 490, y: 105, r: 16 },
    { x: 200, y: 285, r: 14 }, { x: 345, y: 345, r: 13 }, { x: 500, y: 290, r: 15 },
    { x: 120, y: 195, r: 9 }, { x: 585, y: 195, r: 9 },
    { x: 60, y: 90, r: 7 }, { x: 640, y: 90, r: 7 }, { x: 70, y: 320, r: 7 }, { x: 635, y: 320, r: 7 },
  ];
  const edges = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [4, 5], [5, 6],
    [1, 7], [4, 7], [3, 8], [6, 8], [7, 9], [8, 10], [7, 11], [8, 12],
  ];
  return (
    <>
      <g className="stroke-primary" strokeWidth="1.2" fill="none" opacity="0.28" strokeDasharray="3 6">
        <circle cx="350" cy="197" r="95" />
        <circle cx="350" cy="197" r="165" />
      </g>
      <g className="stroke-primary" strokeWidth="1.6" opacity="0.45">
        {edges.map(([a, b], i) => (
          <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} />
        ))}
      </g>
      {nodes.map((n, i) => (
        <g key={i}>
          <circle cx={n.x} cy={n.y} r={n.r + 9} className={n.hub ? "fill-accent" : "fill-primary"} opacity="0.14" />
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            className={n.hub ? "fill-accent" : i % 2 === 0 ? "fill-primary" : "fill-primary-container"}
            opacity="0.95"
          />
        </g>
      ))}
      <circle cx="350" cy="197" r="10" className="fill-on-primary" opacity="0.9" />
    </>
  );
}

function BrowserArt() {
  return (
    <>
      <rect x="145" y="52" width="410" height="296" rx="14" className="fill-primary" opacity="0.14" transform="translate(12 14)" />
      <rect x="145" y="52" width="410" height="296" rx="14" className="fill-surface-container-lowest stroke-outline-variant" strokeWidth="1.5" />
      <path d="M145 66a14 14 0 0 1 14-14h382a14 14 0 0 1 14 14v26H145z" className="fill-primary-container" opacity="0.95" />
      <circle cx="170" cy="72" r="6" className="fill-accent" />
      <circle cx="190" cy="72" r="6" className="fill-on-primary" opacity="0.7" />
      <circle cx="210" cy="72" r="6" className="fill-on-primary" opacity="0.45" />
      <rect x="240" y="64" width="250" height="16" rx="8" className="fill-on-primary" opacity="0.22" />
      {/* Page: hero block, two lines, cards */}
      <rect x="170" y="110" width="200" height="100" rx="8" className="fill-primary" opacity="0.92" />
      <rect x="390" y="116" width="140" height="10" rx="5" className="fill-primary-container" opacity="0.8" />
      <rect x="390" y="138" width="120" height="8" rx="4" className="fill-outline-variant" opacity="0.7" />
      <rect x="390" y="156" width="130" height="8" rx="4" className="fill-outline-variant" opacity="0.7" />
      <rect x="390" y="182" width="64" height="26" rx="13" className="fill-accent" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={170 + i * 125} y="228" width="110" height="100" rx="8" className="fill-surface-container" />
          <circle cx={190 + i * 125} cy="252" r="9" className={i === 1 ? "fill-accent" : "fill-primary"} opacity="0.9" />
          <rect x={206 + i * 125} y="247" width="60" height="8" rx="4" className="fill-outline-variant" opacity="0.8" />
          <rect x={182 + i * 125} y="276" width="84" height="7" rx="3.5" className="fill-outline-variant" opacity="0.6" />
          <rect x={182 + i * 125} y="292" width="66" height="7" rx="3.5" className="fill-outline-variant" opacity="0.6" />
        </g>
      ))}
      {/* Floating code chip and cursor */}
      <rect x="500" y="262" width="150" height="86" rx="10" className="fill-primary" opacity="0.96" />
      <g className="stroke-on-primary" strokeWidth="3" strokeLinecap="round" opacity="0.8">
        <path d="M530 290l-14 14 14 14" fill="none" />
        <path d="M586 290l14 14-14 14" fill="none" />
        <line x1="565" y1="286" x2="551" y2="322" />
      </g>
      <path d="M96 150l0 46 12-11 9 20 8-4-9-19 16-1z" className="fill-accent" />
    </>
  );
}

function BrandArt() {
  const swatches = ["fill-primary", "fill-primary-container", "fill-accent", "fill-surface-container-highest"];
  return (
    <>
      <rect x="175" y="48" width="350" height="298" rx="14" className="fill-surface-container-lowest stroke-outline-variant" strokeWidth="1.5" />
      {/* Type specimen */}
      <text x="205" y="170" fontSize="112" fontWeight="700" className="fill-primary" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
        Aa
      </text>
      <rect x="205" y="190" width="150" height="9" rx="4.5" className="fill-primary-container" opacity="0.85" />
      <rect x="205" y="210" width="110" height="7" rx="3.5" className="fill-outline-variant" opacity="0.8" />
      {/* Type scale */}
      <g className="fill-outline-variant" opacity="0.75">
        <rect x="395" y="90" width="100" height="22" rx="4" />
        <rect x="395" y="124" width="82" height="16" rx="4" />
        <rect x="395" y="152" width="64" height="11" rx="4" />
        <rect x="395" y="175" width="90" height="8" rx="4" />
        <rect x="395" y="192" width="74" height="8" rx="4" />
      </g>
      {/* Swatches */}
      {swatches.map((c, i) => (
        <circle key={i} cx={225 + i * 62} cy="290" r="24" className={`${c} stroke-surface-container-lowest`} strokeWidth="3" />
      ))}
      <rect x="205" y="238" width="290" height="1.5" className="fill-outline-variant" opacity="0.6" />
      {/* Layout guides */}
      <g className="stroke-accent" strokeWidth="1.2" strokeDasharray="4 5" opacity="0.7">
        <line x1="175" y1="228" x2="525" y2="228" />
        <line x1="380" y1="48" x2="380" y2="346" />
      </g>
      <rect x="520" y="130" width="130" height="150" rx="12" className="fill-primary-container" opacity="0.95" />
      <circle cx="585" cy="190" r="30" className="fill-accent" opacity="0.95" />
      <rect x="544" y="236" width="82" height="9" rx="4.5" className="fill-on-primary" opacity="0.7" />
      <rect x="556" y="254" width="58" height="7" rx="3.5" className="fill-on-primary" opacity="0.45" />
    </>
  );
}

function PathArt() {
  const steps = [
    { x: 150, y: 300 }, { x: 255, y: 250 }, { x: 360, y: 200 }, { x: 465, y: 150 },
  ];
  return (
    <>
      {/* Stepped route */}
      {steps.map((s, i) => (
        <g key={i}>
          <rect x={s.x - 48} y={s.y} width="96" height={H - s.y} rx="6" className={i === 3 ? "fill-primary" : "fill-primary-container"} opacity={0.5 + i * 0.15} />
          <rect x={s.x - 48} y={s.y} width="96" height="12" rx="6" className="fill-primary" opacity="0.9" />
        </g>
      ))}
      <path d="M150 288 C 200 270, 220 262, 255 238 S 320 200, 360 188 S 430 150, 465 138" className="stroke-accent" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" fill="none" />
      {/* Learner markers on each step */}
      {steps.map((s, i) => (
        <circle key={`m${i}`} cx={s.x} cy={s.y - 16} r={i === 3 ? 0 : 9} className="fill-accent" opacity={0.55 + i * 0.15} />
      ))}
      {/* Goal flag */}
      <line x1="465" y1="138" x2="465" y2="64" className="stroke-primary" strokeWidth="4" strokeLinecap="round" />
      <path d="M467 66h52l-14 17 14 17h-52z" className="fill-accent" />
      <circle cx="465" cy="138" r="8" className="fill-on-primary" opacity="0.9" />
      {/* Light-bulb idea, top left */}
      <circle cx="160" cy="95" r="26" className="fill-accent" opacity="0.22" />
      <circle cx="160" cy="95" r="15" className="fill-accent" opacity="0.9" />
      <rect x="152" y="112" width="16" height="7" rx="2" className="fill-primary" opacity="0.8" />
      <g className="stroke-accent" strokeWidth="2" strokeLinecap="round" opacity="0.7">
        <line x1="160" y1="60" x2="160" y2="50" />
        <line x1="190" y1="72" x2="198" y2="64" />
        <line x1="130" y1="72" x2="122" y2="64" />
      </g>
      <circle cx="590" cy="320" r="40" className="fill-primary" opacity="0.1" />
    </>
  );
}

function GrowthArt() {
  const bars = [
    { x: 212, h: 66 }, { x: 258, h: 98 }, { x: 304, h: 132 }, { x: 350, h: 168 }, { x: 396, h: 206 }, { x: 442, h: 246 },
  ];
  const base = H - 40;
  return (
    <>
      {bars.map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={base - b.h}
          width="32"
          height={b.h}
          rx="5"
          className={i === bars.length - 1 ? "fill-accent" : i % 2 ? "fill-primary-container" : "fill-primary"}
          opacity="0.92"
        />
      ))}
      <polyline
        points={bars.map((b) => `${b.x + 16},${base - b.h - 24}`).join(" ")}
        fill="none"
        className="stroke-primary"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {bars.map((b, i) => (
        <circle key={i} cx={b.x + 16} cy={base - b.h - 24} r="6.5" className="fill-surface-container-lowest stroke-primary" strokeWidth="3" />
      ))}
      <line x1="196" y1={base} x2="490" y2={base} className="stroke-primary" strokeWidth="2" opacity="0.5" />
      {/* Target */}
      <g transform="translate(262 78)">
        <circle r="40" className="fill-accent" opacity="0.18" />
        <circle r="27" className="fill-none stroke-accent" strokeWidth="4" />
        <circle r="14" className="fill-none stroke-accent" strokeWidth="4" />
        <circle r="4.5" className="fill-accent" />
      </g>
    </>
  );
}

const ART: Record<ArtVariant, () => React.ReactElement> = {
  planes: PlanesArt,
  tower: TowerArt,
  network: NetworkArt,
  browser: BrowserArt,
  brand: BrandArt,
  path: PathArt,
  growth: GrowthArt,
};

/**
 * How much the subject is scaled so it stays whole inside the frame it is
 * shown in. The backdrop always fills edge to edge; only the subject shrinks.
 * - "wide"   landscape boxes (the drawing's own shape)
 * - "square" square boxes
 * - "tall"   portrait boxes (3:4, 4:5), where `slice` crops the sides
 */
export type ArtFit = "wide" | "square" | "tall";
const FIT_SCALE: Record<ArtFit, number> = { wide: 1, square: 0.84, tall: 0.66 };

export function ArchitecturalArt({
  variant = "planes",
  label,
  className = "",
  fit = "wide",
}: {
  variant?: ArtVariant;
  label: string;
  className?: string;
  fit?: ArtFit;
}) {
  const id = useId().replace(/:/g, "");
  const Art = ART[variant];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={label}
    >
      <Backdrop id={id} />
      <g transform={`translate(${W / 2} ${H / 2}) scale(${FIT_SCALE[fit]}) translate(${-W / 2} ${-H / 2})`}>
        <Art />
      </g>
    </svg>
  );
}
