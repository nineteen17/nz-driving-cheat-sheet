/* Top-down give way diagrams. NZ drives on the LEFT.
   Canvas 240x240. Intersection box 80..160. Lane centres:
   northbound x=100, southbound x=140, eastbound y=100, westbound y=140. */

type Dir = "N" | "S" | "E" | "W";
type Car = {
  dir: Dir;              // direction of travel
  path: string;          // SVG path from the car through the intersection
  you?: boolean;
  order?: 1 | 2 | "go";  // 1 = goes first, 2 = waits, "go" = both go
};
type Sign = { kind: "stop" | "giveway"; x: number; y: number };

export type DiagramSpec = {
  title: string;
  caption: string;
  t?: boolean;           // T-intersection: no road above
  cars: Car[];
  signs?: Sign[];
};

const CAR_POS: Record<Dir, { x: number; y: number; rot: number }> = {
  N: { x: 100, y: 196, rot: 0 },
  S: { x: 140, y: 44, rot: 180 },
  E: { x: 44, y: 100, rot: 90 },
  W: { x: 196, y: 140, rot: -90 },
};

// Paths start at the car centre.
const P = {
  N_straight: "M100 196 L100 6",
  N_right: "M100 196 L100 160 C100 145 145 100 160 100 L234 100",
  S_straight: "M140 44 L140 234",
  S_left: "M140 44 L140 80 C140 90 150 100 160 100 L234 100",
  S_right: "M140 44 L140 80 C140 95 95 140 80 140 L6 140",
  E_straight: "M44 100 L234 100",
  E_right: "M44 100 L80 100 C110 100 140 130 140 160 L140 234",
  W_straight: "M196 140 L6 140",
};

export const DIAGRAMS: Record<string, DiagramSpec> = {
  signs: {
    title: "Rule 1 · Signs first",
    caption: "You have a stop sign and they don’t. They go first, even though they’re on your left.",
    cars: [
      { dir: "N", path: P.N_straight, you: true, order: 2 },
      { dir: "E", path: P.E_straight, order: 1 },
    ],
    signs: [{ kind: "stop", x: 66, y: 174 }],
  },
  turning: {
    title: "Rule 2 · Turning gives way to straight",
    caption: "You’re turning right, they’re going straight. They go first.",
    cars: [
      { dir: "N", path: P.N_right, you: true, order: 2 },
      { dir: "S", path: P.S_straight, order: 1 },
    ],
  },
  "right-left": {
    title: "Rule 3 · Right gives way to left",
    caption: "You’re turning right, they’re oncoming and turning left into the same road. They go first.",
    cars: [
      { dir: "N", path: P.N_right, you: true, order: 2 },
      { dir: "S", path: P.S_left, order: 1 },
    ],
  },
  "t-intersection": {
    title: "Rule 4 · Top of the T goes first",
    caption: "You’re coming out of the side road. They’re on the through road, even turning into your road. They go first.",
    t: true,
    cars: [
      { dir: "N", path: P.N_right, you: true, order: 2 },
      { dir: "E", path: P.E_right, order: 1 },
    ],
  },
  "give-way-right": {
    title: "Rule 5 · Give way to your right",
    caption: "No signs, both going straight. They’re on your right, so they go first.",
    cars: [
      { dir: "N", path: P.N_straight, you: true, order: 2 },
      { dir: "W", path: P.W_straight, order: 1 },
    ],
  },
  "stop-vs-giveway": {
    title: "Stop sign against give way sign",
    caption: "You face a stop sign, they face a give way sign. They go first.",
    cars: [
      { dir: "N", path: P.N_straight, you: true, order: 2 },
      { dir: "E", path: P.E_straight, order: 1 },
    ],
    signs: [
      { kind: "stop", x: 66, y: 174 },
      { kind: "giveway", x: 66, y: 66 },
    ],
  },
  "both-right": {
    title: "Both turning right",
    caption: "You’re both turning right from opposite directions. Neither gives way: turn in front of each other. Take care with trucks and buses, which need more room.",
    cars: [
      { dir: "N", path: P.N_right, you: true, order: "go" },
      { dir: "S", path: P.S_right, order: "go" },
    ],
  },
};

const OTHER = "#e3dbd0";

function CarShape({ car, id }: { car: Car; id: string }) {
  const p = CAR_POS[car.dir];
  const fill = car.you ? "var(--c)" : OTHER;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
      <rect x={-9} y={-15} width={18} height={30} rx={4} fill={fill} />
      <rect x={-6.5} y={-10} width={13} height={6} rx={1.5} fill="var(--bg-deep)" opacity={0.75} />
      <rect x={-6.5} y={8} width={13} height={3.5} rx={1} fill="var(--bg-deep)" opacity={0.5} />
      <title>{car.you ? "You" : "Other driver"}</title>
      {car.order !== undefined && (
        <g transform={`rotate(${-p.rot}) translate(17 -17)`}>
          <circle r={10} fill="var(--bg-deep)" stroke={fill} strokeWidth={2} />
          <text textAnchor="middle" dy="0.35em" fontSize={car.order === "go" ? 7 : 11} fontWeight={800} fill={fill}>
            {car.order === "go" ? "GO" : car.order}
          </text>
        </g>
      )}
      <desc id={id} />
    </g>
  );
}

function SignShape({ s }: { s: Sign }) {
  if (s.kind === "stop") {
    const r = 11, pts = Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI / 8) + (i * Math.PI) / 4;
      return `${(s.x + r * Math.cos(a)).toFixed(1)},${(s.y + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    return (
      <g>
        <polygon points={pts} fill="#dc2626" stroke="#fff" strokeWidth={1.2} />
        <text x={s.x} y={s.y} textAnchor="middle" dy="0.35em" fontSize={5.6} fontWeight={800} fill="#fff">STOP</text>
      </g>
    );
  }
  return (
    <polygon
      points={`${s.x - 11},${s.y - 8} ${s.x + 11},${s.y - 8} ${s.x},${s.y + 11}`}
      fill="#fff" stroke="#dc2626" strokeWidth={3} strokeLinejoin="round"
    />
  );
}

export function GiveWayDiagram({ name }: { name: string }) {
  const d = DIAGRAMS[name];
  if (!d) return null;
  const mid = `arrow-${name}`;
  return (
    <figure className="gw-fig">
      <svg viewBox="0 0 240 240" role="img" aria-label={`${d.title}. ${d.caption}`}>
        <defs>
          {[["you", "var(--c)"], ["other", OTHER]].map(([k, col]) => (
            <marker key={k} id={`${mid}-${k}`} viewBox="0 0 10 10" refX={6} refY={5} markerWidth={5} markerHeight={5} orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={col} />
            </marker>
          ))}
        </defs>
        <rect width={240} height={240} fill="var(--bg-deep)" />
        {/* roads */}
        <rect x={0} y={80} width={240} height={80} fill="var(--surface-2)" />
        <rect x={80} y={d.t ? 80 : 0} width={80} height={d.t ? 160 : 240} fill="var(--surface-2)" />
        {/* centre lines */}
        <g stroke="var(--faint)" strokeWidth={1.5} strokeDasharray="8 7" opacity={0.8}>
          <line x1={0} y1={120} x2={80} y2={120} />
          <line x1={160} y1={120} x2={240} y2={120} />
          <line x1={120} y1={160} x2={120} y2={240} />
          {!d.t && <line x1={120} y1={0} x2={120} y2={80} />}
        </g>
        {/* limit lines for approaches with signs */}
        {d.signs?.map((s, i) => (
          <line key={i}
            {...(s.y > 120 ? { x1: 80, y1: 162, x2: 120, y2: 162 } : { x1: 78, y1: 80, x2: 78, y2: 120 })}
            stroke="#fff" strokeWidth={2.5} opacity={0.85} />
        ))}
        {/* paths: whoever waits is dashed */}
        {d.cars.map((c, i) => (
          <path key={i} d={c.path} fill="none"
            stroke={c.you ? "var(--c)" : OTHER} strokeWidth={3} strokeLinecap="round"
            strokeDasharray={c.order === 2 ? "2 7" : undefined} opacity={c.order === 2 ? 0.9 : 0.7}
            markerEnd={`url(#${mid}-${c.you ? "you" : "other"})`} />
        ))}
        {d.cars.map((c, i) => <CarShape key={i} car={c} id={`${mid}-${i}`} />)}
        {d.signs?.map((s, i) => <SignShape key={i} s={s} />)}
      </svg>
      <figcaption>
        <strong>{d.title}</strong>
        <span>{d.caption}</span>
      </figcaption>
    </figure>
  );
}

export function DiagramGrid({ names }: { names: string[] }) {
  return (
    <div className="gw-grid">
      {names.map((n) => <GiveWayDiagram key={n} name={n} />)}
      <p className="gw-legend">
        <span><i className="dot you" /> You</span>
        <span><i className="dot other" /> Other driver</span>
        <span><b>1</b> goes first</span>
        <span><b>2</b> waits (dotted path)</span>
      </p>
    </div>
  );
}
