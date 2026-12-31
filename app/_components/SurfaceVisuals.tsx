// One small illustration per feature section, drawn as SVG so they stay sharp at any size.
// Each has a single gentle movement, which is switched off for people who prefer reduced motion.

const motion = (css: string) => `@media (prefers-reduced-motion:no-preference){${css}}`;

type Row = [name: string, type: string];
const ROW = 27;

// The agent answers a follow-up request by adding a column to a table that's already there.
export function CanvasVisual() {
  return (
    <Frame label="A database diagram where the agent adds a status column to the orders table">
      <style>
        {motion(
          "@keyframes nx-row{0%,18%{opacity:0;transform:translateX(-10px)}28%,92%{opacity:1;transform:none}100%{opacity:0}}.nx-row{animation:nx-row 7s ease-out infinite}"
        )}
      </style>
      <EntityTable x={20} y={34} name="customers" rows={[["id", "PK"], ["email", "text"]]} />
      <EntityTable x={226} y={62} name="orders" rows={[["id", "PK"], ["customer_id", "FK"]]} openRow />

      <path
        d="M174 80C204 80 196 137 222 137M216 132L223 137L216 142"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="fill-none stroke-brand-soft"
      />

      <g className="nx-row">
        <rect x={227} y={151} width={152} height={26} className="fill-brand/35" />
        <text x={238} y={169} className="fill-white font-mono text-[12px]">status</text>
        <text x={368} y={169} textAnchor="end" className="fill-brand-soft font-mono text-[11px]">text</text>
      </g>

      {/* Selection box, showing which shape is being edited */}
      <rect x={220} y={56} width={166} height={128} strokeWidth={1.5} className="fill-none stroke-brand" />
      {[[220, 56], [386, 56], [220, 184], [386, 184]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 4} y={y - 4} width={8} height={8} rx={2} className="fill-white stroke-brand" />
      ))}

      <rect x={20} y={226} width={360} height={44} rx={14} className="fill-brand/15 stroke-brand-soft/30" />
      <text x={38} y={253} className="fill-white/90 text-[14px]">Add a status column to orders</text>
      <rect x={344} y={235} width={26} height={26} rx={13} className="fill-brand" />
      <path d="M357 254V243M352 247.5L357 242.5L362 247.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-white" />
    </Frame>
  );
}

function EntityTable({ x, y, name, rows, openRow }: { x: number; y: number; name: string; rows: Row[]; openRow?: boolean }) {
  const height = 34 + (rows.length + (openRow ? 1 : 0)) * ROW;
  return (
    <g>
      <rect x={x} y={y} width={154} height={height} rx={9} className="fill-[#151024] stroke-brand-soft/40" />
      <path d={`M${x} ${y + 34}V${y + 9}a9 9 0 0 1 9 -9H${x + 145}a9 9 0 0 1 9 9V${y + 34}Z`} className="fill-brand/45" />
      <text x={x + 12} y={y + 22} className="fill-white text-[14px] font-semibold">{name}</text>
      {rows.map(([column, type], i) => (
        <g key={column}>
          <text x={x + 12} y={y + 52 + i * ROW} className="fill-white/85 font-mono text-[12px]">{column}</text>
          <text x={x + 142} y={y + 52 + i * ROW} textAnchor="end" className="fill-brand-soft font-mono text-[11px]">{type}</text>
        </g>
      ))}
    </g>
  );
}

// A diagram on the left feeding a written spec on the right, line by line.
export function DocsVisual() {
  const steps = [
    { shape: "Log in", heading: "1. Log in", y: 84 },
    { shape: "Check code", heading: "2. Check the code", y: 150 },
    { shape: "Open app", heading: "3. Open the app", y: 216 },
  ];
  return (
    <Frame label="A three-step diagram being turned into a written spec">
      <style>
        {motion("@keyframes nx-flow{to{stroke-dashoffset:-24}}.nx-flow{animation:nx-flow 1.6s linear infinite}")}
      </style>
      <path d="M72 100V134M72 166V200" strokeWidth={2} className="stroke-brand-soft/60" />
      <rect x={186} y={22} width={194} height={256} rx={12} className="fill-[#151024] stroke-brand-soft/30" />
      <text x={204} y={54} className="fill-white text-[17px] font-semibold">Login spec</text>

      {steps.map(({ shape, heading, y }) => (
        <g key={shape}>
          <path
            d={`M124 ${y}C156 ${y} 152 ${y} 198 ${y}`}
            strokeWidth={2}
            strokeDasharray="4 8"
            strokeLinecap="round"
            className="nx-flow fill-none stroke-brand"
          />
          <rect x={20} y={y - 18} width={104} height={36} rx={9} strokeWidth={1.5} className="fill-brand/25 stroke-brand" />
          <text x={72} y={y + 5} textAnchor="middle" className="fill-white text-[13px] font-medium">{shape}</text>

          <text x={206} y={y + 5} className="fill-white/95 text-[14px] font-medium">{heading}</text>
          <rect x={206} y={y + 17} width={152} height={5} rx={2.5} className="fill-brand-soft/25" />
          <rect x={206} y={y + 28} width={104} height={5} rx={2.5} className="fill-brand-soft/25" />
        </g>
      ))}
    </Frame>
  );
}

// The board's real four stages, with a teammate dragging a card to the next one.
export function BoardVisual() {
  const columns = [
    { title: "Planning", cards: ["Pricing", "Search"] },
    { title: "In progress", cards: ["Sign-up"] },
    { title: "In review", cards: [] },
    { title: "Done", cards: ["Login", "Emails"] },
  ];
  const columnX = (i: number) => 10 + i * 96;
  return (
    <Frame label="A board with four stages and a card being dragged from In progress to In review">
      <style>
        {motion(
          "@keyframes nx-drag{0%,20%{transform:translate(-96px,58px)}34%{transform:translate(-60px,24px) rotate(3deg)}50%,88%{transform:none;opacity:1}96%{transform:none;opacity:0}97%{transform:translate(-96px,58px);opacity:0}100%{transform:translate(-96px,58px);opacity:1}}.nx-drag{animation:nx-drag 7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}"
        )}
      </style>
      {columns.map(({ title, cards }, i) => (
        <g key={title}>
          <rect x={columnX(i)} y={24} width={90} height={252} rx={11} className="fill-white/4 stroke-brand-soft/15" />
          <text x={columnX(i) + 10} y={47} className="fill-brand-soft text-[12.5px] font-medium">{title}</text>
          {cards.map((card, j) => (
            <Card key={card} x={columnX(i) + 6} y={60 + j * 58} title={card} />
          ))}
        </g>
      ))}

      <g className="nx-drag">
        <Card x={columnX(2) + 6} y={60} title="Mobile" active />
        <path d="M262 96V113L266.8 108.8L273.5 108Z" strokeWidth={1.2} className="fill-brand-soft stroke-[#0d0a17]" />
        <rect x={231} y={115} width={66} height={20} rx={6} className="fill-brand-soft" />
        <text x={264} y={129} textAnchor="middle" className="fill-[#1a0f3d] text-[11.5px] font-semibold">Teammate</text>
      </g>
    </Frame>
  );
}

function Card({ x, y, title, active }: { x: number; y: number; title: string; active?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={78}
        height={50}
        rx={8}
        strokeWidth={active ? 1.5 : 1}
        className={active ? "fill-[#38207f] stroke-brand-soft" : "fill-[#1b1430] stroke-brand-soft/25"}
      />
      <text x={x + 9} y={y + 21} className="fill-white text-[12.5px] font-medium">{title}</text>
      <rect x={x + 9} y={y + 32} width={44} height={5} rx={2.5} className="fill-brand-soft/30" />
    </g>
  );
}

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-linear-to-br from-brand-soft/40 via-brand/15 to-brand/45 p-px shadow-2xl shadow-brand/15">
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label={label}
        className="block w-full rounded-[15px] bg-[#0d0a17] bg-radial-[at_80%_0%] from-brand/25 to-transparent to-60%"
      >
        {children}
      </svg>
    </div>
  );
}
