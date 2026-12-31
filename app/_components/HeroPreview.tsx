import Image from "next/image";

// The hero's looping preview, drawn in code: the agent sketches a flowchart and writes each
// step in the doc as it draws the matching shape. Every part shares one loop and has its own start and end point in it, in percent.
// People who prefer reduced motion get the finished picture, with nothing moving.

const LOOP_SECONDS = 16;

type Effect = "draw" | "fade" | "write";
const TIMELINE = {
  placed: ["draw", 3, 13],
  placedText: ["fade", 10, 13],
  title: ["write", 3, 7],
  intro1: ["write", 8, 11],
  intro2: ["write", 11, 14],

  toPaid: ["draw", 15, 18],
  paid: ["draw", 20, 30],
  paidText: ["fade", 27, 30],
  steps: ["write", 20, 22],
  step1: ["write", 23, 30],

  toShip: ["draw", 32, 36],
  ship: ["draw", 38, 46],
  shipText: ["fade", 43, 46],
  step2: ["write", 38, 46],

  toReceipt: ["draw", 48, 52],
  receipt: ["draw", 54, 62],
  receiptText: ["fade", 59, 62],
  step3: ["write", 54, 62],

  toRetry: ["draw", 64, 68],
  retry: ["draw", 70, 78],
  retryText: ["fade", 75, 78],
  step4: ["write", 70, 78],
} satisfies Record<string, [Effect, number, number]>;

type Part = keyof typeof TIMELINE;
const part = (name: Part) => `nx-${name}`;

// Where the agent's cursor is at each point of the loop, following the shapes it draws.
const CURSOR_PATH: [percent: number, x: number, y: number][] = [
  [0, 230, 20], [3, 40, 36], [13, 190, 90], [15, 115, 90], [18, 115, 130], [20, 60, 180], [30, 177, 180],
  [32, 177, 180], [36, 262, 180], [38, 270, 153], [46, 420, 207], [48, 345, 207], [52, 345, 292], [54, 270, 300],
  [62, 420, 354], [64, 115, 226], [68, 115, 292], [70, 40, 300], [78, 190, 354], [100, 230, 354],
];

const HIDDEN: Record<Effect, string> = {
  draw: "opacity:0;stroke-dashoffset:1",
  fade: "opacity:0",
  write: "clip-path:inset(0 100% 0 0)",
};
const SHOWN: Record<Effect, string> = {
  draw: "opacity:1;stroke-dashoffset:0",
  fade: "opacity:1",
  write: "clip-path:inset(0 0 0 0);opacity:1",
};

function buildStyles() {
  const rule = (name: string, frames: string) =>
    `@keyframes ${name}{${frames}}.${name}{animation:${name} ${LOOP_SECONDS}s linear infinite}`;

  const parts = Object.entries(TIMELINE).map(([name, [effect, start, end]]) => {
    const visible = effect === "draw" ? `${start + 0.1}%{opacity:1}` : "";
    return rule(
      `nx-${name}`,
      `0%,${start}%{${HIDDEN[effect as Effect]}}${visible}${end}%,95%{${SHOWN[effect as Effect]}}98%,100%{${SHOWN[effect as Effect]};opacity:0}`
    );
  });
  const cursorMove = rule(
    "nx-cursor",
    CURSOR_PATH.map(([percent, x, y]) => `${percent}%{transform:translate(${x}px,${y}px)}`).join("")
  );
  const between = (name: string, start: number, end: number) =>
    rule(name, `0%,${start}%{opacity:0}${start + 1}%,${end}%{opacity:1}${end + 1}%,100%{opacity:0}`);

  return `.nx-only-motion{opacity:0}@media (prefers-reduced-motion:no-preference){${[
    ...parts,
    cursorMove,
    between("nx-working", 1, 79),
    between("nx-done", 80, 96),
  ].join("")}}`;
}

export function HeroPreview() {
  return (
    <div className="mx-auto mt-16 max-w-5xl rounded-2xl bg-linear-to-br from-brand-soft/50 via-brand/20 to-brand/60 p-px shadow-[0_30px_120px_-30px] shadow-brand/50">
      <style>{buildStyles()}</style>
      <div
        role="img"
        aria-label="Nexora preview: the agent draws a checkout flowchart on the canvas while writing the steps in the doc"
        className="overflow-hidden rounded-[15px] bg-[#0d0a17] text-left"
      >
        <div className="flex h-12 items-center justify-between gap-3 border-b border-brand-soft/12 px-4 text-xs">
          <span className="flex items-center gap-2 font-medium">
            <Image src="/brand/mascot-dark.png" alt="" width={20} height={20} className="size-5" />
            Checkout plan
          </span>
          <AgentStatus />
        </div>

        <div className="grid md:grid-cols-[3fr_2fr]">
          <Canvas />
          <Doc />
        </div>
      </div>
    </div>
  );
}

// The two labels share one spot; the loop shows one at a time.
function AgentStatus() {
  const label = "col-start-1 row-start-1 justify-self-center";
  return (
    <span className="grid rounded-full border border-brand-soft/20 bg-brand/15 px-3 py-1 text-brand-soft">
      <span className={`nx-only-motion nx-working ${label}`}>Agent is drawing and writing</span>
      <span className={`nx-done ${label}`}>Agent is done</span>
    </span>
  );
}

function Canvas() {
  return (
    <div className="bg-[radial-gradient(circle,rgb(184_162_255/0.16)_1px,transparent_1px)] bg-size-[20px_20px]">
      <svg viewBox="0 0 460 390" className="block w-full">
        <Box x={40} y={36} name="placed" label="Order placed" />
        <Arrow name="toPaid" d="M115 90V133L110 126L115 133L120 126" />

        <polygon
          points="115,134 177,180 115,226 53,180"
          pathLength={1}
          strokeDasharray={1}
          strokeWidth={2}
          className={`fill-brand/35 stroke-brand-soft ${part("paid")}`}
        />
        <text x={115} y={185} textAnchor="middle" className={`fill-white text-[15px] font-medium ${part("paidText")}`}>
          Paid?
        </text>

        <Arrow name="toShip" d="M177 180H268L261 175L268 180L261 185" />
        <text x={220} y={170} textAnchor="middle" className={`fill-brand-soft text-[13px] ${part("shipText")}`}>
          Yes
        </text>
        <Box x={270} y={153} name="ship" label="Pack and ship" />

        <Arrow name="toReceipt" d="M345 207V298L340 291L345 298L350 291" />
        <Box x={270} y={300} name="receipt" label="Send receipt" />

        <Arrow name="toRetry" d="M115 226V298L110 291L115 298L120 291" />
        <text x={128} y={266} className={`fill-brand-soft text-[13px] ${part("retryText")}`}>
          No
        </text>
        <Box x={40} y={300} name="retry" label="Ask to try again" />

        {/* The outer group shows the cursor only while drawing; the inner one moves it. */}
        <g className="nx-only-motion nx-working">
          <g className="nx-cursor">
            <path d="M0 0V17L4.8 12.8L11.5 12Z" className="fill-brand stroke-white" strokeWidth={1.2} />
            <rect x={12} y={15} width={50} height={21} rx={6} className="fill-brand" />
            <text x={37} y={30} textAnchor="middle" className="fill-white text-[12px] font-medium">
              Agent
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}

type BoxPart = "placed" | "ship" | "receipt" | "retry";

function Box({ x, y, name, label }: { x: number; y: number; name: BoxPart; label: string }) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={150}
        height={54}
        rx={10}
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={2}
        className={`fill-brand/20 stroke-brand ${part(name)}`}
      />
      <text
        x={x + 75}
        y={y + 32}
        textAnchor="middle"
        className={`fill-white text-[15px] font-medium ${part(`${name}Text`)}`}
      >
        {label}
      </text>
    </>
  );
}

// The line and its head are one unbroken path, so the head is drawn last.
function Arrow({ name, d }: { name: Part; d: string }) {
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray={1}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`fill-none stroke-brand-soft ${part(name)}`}
    />
  );
}

function Doc() {
  const steps: [Part, string][] = [
    ["step1", "Check the payment"],
    ["step2", "Pack and ship the order"],
    ["step3", "Email the receipt"],
    ["step4", "If payment fails, ask to try again"],
  ];
  return (
    <div className="border-t border-brand-soft/12 bg-white/2 p-6 text-sm md:border-t-0 md:border-l md:p-7">
      <p className={`font-heading text-xl font-semibold text-white ${part("title")}`}>Checkout flow</p>
      <p className="mt-3 leading-6 text-white/65">
        <span className={`block ${part("intro1")}`}>What happens after someone</span>
        <span className={`block ${part("intro2")}`}>places an order.</span>
      </p>
      <p className={`mt-6 font-medium text-white ${part("steps")}`}>Steps</p>
      <ol className="mt-3 space-y-3 text-white/75">
        {steps.map(([name, text], i) => (
          <li key={name} className={`flex items-center gap-3 ${part(name)}`}>
            <span className="flex size-5 shrink-0 items-center justify-center rounded-md bg-brand/30 text-[11px] font-medium text-brand-soft">
              {i + 1}
            </span>
            {text}
          </li>
        ))}
      </ol>
    </div>
  );
}
