/* Top-down give way diagrams. NZ drives on the LEFT.
   Canvas 240x240. Intersection box 80..160. Lane centres:
   northbound x=100, southbound x=140, eastbound y=100, westbound y=140. */

type Dir = "N" | "S" | "E" | "W";
type Car = {
  dir: Dir;              // direction of travel
  path: string;          // SVG path from the car through the intersection
  you?: boolean;
  order?: 1 | 2 | "go";  // 1 = goes first, 2 = waits, "go" = both go
  pos?: { x: number; y: number; rot: number };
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
  N_left: "M100 196 L100 160 C100 150 90 140 80 140 L6 140",
  N_right: "M100 196 L100 160 C100 145 145 100 160 100 L234 100",
  S_straight: "M140 44 L140 234",
  S_left: "M140 44 L140 80 C140 90 150 100 160 100 L234 100",
  S_right: "M140 44 L140 80 C140 95 95 140 80 140 L6 140",
  E_straight: "M44 100 L234 100",
  E_right: "M44 100 L80 100 C110 100 140 130 140 160 L140 234",
  W_straight: "M196 140 L6 140",
};

export const DIAGRAMS: Record<string, DiagramSpec> = {
  "go-straight": {
    title: "You go first · going straight",
    caption: "You’re going straight, they’re oncoming and turning right across you. They wait for you.",
    cars: [
      { dir: "N", path: P.N_straight, you: true, order: 1 },
      { dir: "S", path: P.S_right, order: 2 },
    ],
  },
  "go-left": {
    title: "You go first · turning left",
    caption: "You’re turning left, they’re oncoming and turning right into the same road. They wait for you.",
    cars: [
      { dir: "N", path: P.N_left, you: true, order: 1 },
      { dir: "S", path: P.S_right, order: 2 },
    ],
  },
  "go-t": {
    title: "You go first · on the through road",
    caption: "You’re on the top of the T. They’re coming out of the side road, so they wait for you.",
    t: true,
    cars: [
      { dir: "E", path: P.E_straight, you: true, order: 1 },
      { dir: "N", path: P.N_right, order: 2 },
    ],
  },
  "go-right-side": {
    title: "You go first · they’re on your left",
    caption: "No signs, both going straight. You’re on their right, so they give way to you.",
    cars: [
      { dir: "N", path: P.N_straight, you: true, order: 1 },
      { dir: "E", path: P.E_straight, order: 2 },
    ],
  },
  "go-sign": {
    title: "You go first · they have the sign",
    caption: "They face a stop sign and you have none. They must stop and wait for you.",
    cars: [
      { dir: "N", path: P.N_straight, you: true, order: 1 },
      { dir: "E", path: P.E_straight, order: 2 },
    ],
    signs: [{ kind: "stop", x: 72, y: 56 }],
  },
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
      { kind: "giveway", x: 72, y: 56 },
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
  const p = car.pos ?? CAR_POS[car.dir];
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
  const rb = names.every((n) => n in ROUNDABOUTS || n in MULTI);
  return (
    <div className="gw-grid">
      {names.map((n) =>
        n in ROUNDABOUTS ? <RoundaboutDiagram key={n} name={n} />
        : n in MULTI ? <MultiLaneDiagram key={n} name={n} />
        : <GiveWayDiagram key={n} name={n} />)}
      {rb ? (
        <p className="gw-legend">
          <span><i className="dot you" /> You</span>
          <span><i className="dot other" /> Other driver</span>
          <span><b className="sq">◀</b> signal left here</span>
          <span><b className="sq">▶</b> signal right here</span>
          <span>Traffic goes round clockwise</span>
        </p>
      ) : (
      <p className="gw-legend">
        <span><i className="dot you" /> You</span>
        <span><i className="dot other" /> Other driver</span>
        <span><b>1</b> goes first</span>
        <span><b>2</b> waits (dotted path)</span>
      </p>
      )}
    </div>
  );
}

/* ---------------- Roundabouts ----------------
   Centre (120,120). Traffic circulates CLOCKWISE (NZ drives on the left).
   SVG arcs with sweep-flag 1 run clockwise on screen. */

const R = 50;
const pt = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(120 + R * Math.cos(a)).toFixed(1)} ${(120 + R * Math.sin(a)).toFixed(1)}`;
};
const xy = (deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: 120 + R * Math.cos(a), y: 120 + R * Math.sin(a) };
};
const arc = (from: number, to: number) => {
  const span = (to - from + 360) % 360;
  return `A${R} ${R} 0 ${span > 180 ? 1 : 0} 1 ${pt(to)}`;
};
// Where lane centres meet the circulating track.
const ENTRY_S = 113.58;  // northbound lane x=100, entering from the south
const EXIT_W = 156.42;   // westbound lane y=140
const EXIT_N = 246.42;   // northbound lane x=100
const EXIT_E = 336.42;   // eastbound lane y=100

const YOU_START = "M100 212 L" + pt(ENTRY_S) + " ";
const RB_PATH = {
  left: YOU_START + arc(ENTRY_S, EXIT_W) + " L6 140",
  straight: YOU_START + arc(ENTRY_S, EXIT_N) + " L100 6",
  right: YOU_START + arc(ENTRY_S, EXIT_E) + " L234 100",
};

type Indicator = { side: "L" | "R"; x: number; y: number };
type RbSpec = { title: string; caption: string; cars: Car[]; signals: Indicator[] };

const YOU_CAR = { x: 100, y: 212, rot: 0 };
const ENTRY_SIGNAL = { x: 64, y: 212 };

export const ROUNDABOUTS: Record<string, RbSpec> = {
  "rb-giveway": {
    title: "Give way to your right",
    caption: "Give way to anyone already on the roundabout, coming round from your right. Go when there’s a gap.",
    cars: [
      { dir: "N", you: true, order: 2, pos: YOU_CAR, path: RB_PATH.straight },
      { dir: "N", order: 1, pos: { ...xy(40), rot: 220 }, path: "M" + pt(40) + " " + arc(40, EXIT_W) + " L6 140" },
    ],
    signals: [],
  },
  "rb-left": {
    title: "Going left (first exit)",
    caption: "Signal left on the way in, and keep it on until you’ve left.",
    cars: [{ dir: "N", you: true, pos: YOU_CAR, path: RB_PATH.left }],
    signals: [{ side: "L", ...ENTRY_SIGNAL }],
  },
  "rb-straight": {
    title: "Going straight ahead",
    caption: "No signal on the way in. Signal left as you pass the exit before yours.",
    cars: [{ dir: "N", you: true, pos: YOU_CAR, path: RB_PATH.straight }],
    signals: [{ side: "L", ...xy(190) }],
  },
  "rb-right": {
    title: "Going right, or full circle",
    caption: "Signal right on the way in. Signal left as you pass the exit before yours.",
    cars: [{ dir: "N", you: true, pos: YOU_CAR, path: RB_PATH.right }],
    signals: [{ side: "R", ...ENTRY_SIGNAL }, { side: "L", ...xy(282) }],
  },
};

function IndicatorBadge({ s }: { s: Indicator }) {
  return (
    <g transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
      <rect x={-10} y={-10} width={20} height={20} rx={5} fill="var(--bg-deep)" stroke="var(--c)" strokeWidth={2} />
      <path d={s.side === "L" ? "M-5 0 L4 -6 L4 6 Z" : "M5 0 L-4 -6 L-4 6 Z"} fill="var(--c)" />
      <title>{s.side === "L" ? "Signal left" : "Signal right"}</title>
    </g>
  );
}

export function RoundaboutDiagram({ name }: { name: string }) {
  const d = ROUNDABOUTS[name];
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
        <rect x={0} y={80} width={240} height={80} fill="var(--surface-2)" />
        <rect x={80} y={0} width={80} height={240} fill="var(--surface-2)" />
        <circle cx={120} cy={120} r={74} fill="var(--surface-2)" />
        <circle cx={120} cy={120} r={28} fill="var(--bg-deep)" stroke="var(--border)" strokeWidth={2} />
        <g stroke="var(--faint)" strokeWidth={1.5} strokeDasharray="8 7" opacity={0.8}>
          <line x1={120} y1={0} x2={120} y2={44} />
          <line x1={120} y1={196} x2={120} y2={240} />
          <line x1={0} y1={120} x2={44} y2={120} />
          <line x1={196} y1={120} x2={240} y2={120} />
        </g>
        {/* give way line at your entry */}
        <line x1={80} y1={192} x2={120} y2={192} stroke="#fff" strokeWidth={2.5} strokeDasharray="5 4" opacity={0.85} />
        {d.cars.map((c, i) => (
          <path key={i} d={c.path} fill="none"
            stroke={c.you ? "var(--c)" : OTHER} strokeWidth={3} strokeLinecap="round"
            strokeDasharray={c.order === 2 ? "2 7" : undefined} opacity={c.order === 2 ? 0.9 : 0.75}
            markerEnd={`url(#${mid}-${c.you ? "you" : "other"})`} />
        ))}
        {d.cars.map((c, i) => <CarShape key={i} car={c} id={`${mid}-${i}`} />)}
        {d.signals.map((s, i) => <IndicatorBadge key={i} s={s} />)}
      </svg>
      <figcaption>
        <strong>{d.title}</strong>
        <span>{d.caption}</span>
      </figcaption>
    </figure>
  );
}

/* ---------------- Multi-lane roundabouts ----------------
   Two lanes each way. Northbound: left (kerb) lane x=90, right lane x=110.
   Westbound: left lane y=150. Eastbound: right lane y=110.
   Circulating: outer lane track r=58 (used from the left lane),
   inner lane track r=38 (used from the right lane). Clockwise. */

const OUT = 58, INN = 38;
const pr = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: 120 + r * Math.cos(a), y: 120 + r * Math.sin(a) };
};
const ps = (r: number, deg: number) => { const p = pr(r, deg); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; };
const arcR = (r: number, from: number, to: number) => {
  const span = (to - from + 360) % 360;
  return `A${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${ps(r, to)}`;
};
// angle where a lane centre line meets a track
const deg = (rad: number) => (rad * 180) / Math.PI;
const vAngle = (r: number, x: number, south: boolean) => { const dx = x - 120, dy = Math.sqrt(r * r - dx * dx) * (south ? 1 : -1); return (deg(Math.atan2(dy, dx)) + 360) % 360; };
const hAngle = (r: number, y: number, east: boolean) => { const dy = y - 120, dx = Math.sqrt(r * r - dy * dy) * (east ? 1 : -1); return (deg(Math.atan2(dy, dx)) + 360) % 360; };

const L_IN = vAngle(OUT, 90, true);     // left lane entry
const R_IN = vAngle(INN, 110, true);    // right lane entry
const MP = {
  leftLeft: `M90 214 L${ps(OUT, L_IN)} ${arcR(OUT, L_IN, hAngle(OUT, 150, false))} L6 150`,
  leftStraight: `M90 214 L${ps(OUT, L_IN)} ${arcR(OUT, L_IN, vAngle(OUT, 90, false))} L90 6`,
  rightStraight: `M110 214 L${ps(INN, R_IN)} ${arcR(INN, R_IN, vAngle(INN, 110, false))} L110 6`,
  rightRight: `M110 214 L${ps(INN, R_IN)} ${arcR(INN, R_IN, hAngle(INN, 110, true))} L234 110`,
};
const LEFT_CAR = { x: 90, y: 214, rot: 0 };
const RIGHT_CAR = { x: 110, y: 214, rot: 0 };

export const MULTI: Record<string, RbSpec> = {
  "mrb-left": {
    title: "Two lanes · going left",
    caption: "Use the left lane. Signal left on the way in, stay in the outside lane, and leave into the left lane.",
    cars: [{ dir: "N", you: true, pos: LEFT_CAR, path: MP.leftLeft }],
    signals: [{ side: "L", x: 62, y: 214 }],
  },
  "mrb-straight": {
    title: "Two lanes · going straight",
    caption: "Either lane, unless arrows say otherwise. Stay in your lane all the way through. No signal in, signal left as you pass the exit before yours.",
    cars: [
      { dir: "N", you: true, pos: LEFT_CAR, path: MP.leftStraight },
      { dir: "N", pos: RIGHT_CAR, path: MP.rightStraight },
    ],
    signals: [{ side: "L", ...pr(OUT, 183) }, { side: "L", ...pr(INN, 208) }],
  },
  "mrb-right": {
    title: "Two lanes · going right",
    caption: "Use the right lane. Signal right on the way in, stay in the inside lane, and signal left as you pass the exit before yours.",
    cars: [{ dir: "N", you: true, pos: RIGHT_CAR, path: MP.rightRight }],
    signals: [{ side: "R", x: 178, y: 214 }, { side: "L", ...pr(INN, 278) }],
  },
};

export function MultiLaneDiagram({ name }: { name: string }) {
  const d = MULTI[name];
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
        <rect x={0} y={80} width={240} height={80} fill="var(--surface-2)" />
        <rect x={80} y={0} width={80} height={240} fill="var(--surface-2)" />
        <circle cx={120} cy={120} r={74} fill="var(--surface-2)" />
        {/* circulating lane divider */}
        <circle cx={120} cy={120} r={48} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="5 6" />
        <circle cx={120} cy={120} r={26} fill="var(--bg-deep)" stroke="var(--border)" strokeWidth={2} />
        {/* centre lines (between directions) */}
        <g stroke="var(--faint)" strokeWidth={2}>
          <line x1={120} y1={0} x2={120} y2={46} />
          <line x1={120} y1={194} x2={120} y2={240} />
          <line x1={0} y1={120} x2={46} y2={120} />
          <line x1={194} y1={120} x2={240} y2={120} />
        </g>
        {/* lane lines (same direction) */}
        <g stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} strokeDasharray="6 6">
          <line x1={100} y1={0} x2={100} y2={50} /><line x1={140} y1={0} x2={140} y2={50} />
          <line x1={100} y1={190} x2={100} y2={240} /><line x1={140} y1={190} x2={140} y2={240} />
          <line x1={0} y1={100} x2={50} y2={100} /><line x1={0} y1={140} x2={50} y2={140} />
          <line x1={190} y1={100} x2={240} y2={100} /><line x1={190} y1={140} x2={240} y2={140} />
        </g>
        <line x1={80} y1={196} x2={120} y2={196} stroke="#fff" strokeWidth={2.5} strokeDasharray="5 4" opacity={0.85} />
        {d.cars.map((c, i) => (
          <path key={i} d={c.path} fill="none"
            stroke={c.you ? "var(--c)" : OTHER} strokeWidth={3} strokeLinecap="round" opacity={0.8}
            markerEnd={`url(#${mid}-${c.you ? "you" : "other"})`} />
        ))}
        {d.cars.map((c, i) => <CarShape key={i} car={c} id={`${mid}-${i}`} />)}
        {d.signals.map((s, i) => <IndicatorBadge key={i} s={s} />)}
      </svg>
      <figcaption>
        <strong>{d.title}</strong>
        <span>{d.caption}</span>
      </figcaption>
    </figure>
  );
}
