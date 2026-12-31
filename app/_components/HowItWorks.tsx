"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUp, Mic } from "lucide-react";

// The "How it works" cards: one small looping scene per step, joined by a line that fills as the
// section scrolls into view. The scenes are decorative (the text below says the same thing), so
// screen readers skip them. Loops only run while on screen, and people who prefer reduced motion
// get each scene's finished picture and a full line instead.

type Step = { title: string; body: string };

const SCENES = [ChatScene, DrawScene, TeamScene];

export function HowItWorks({ steps }: { steps: Step[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const dots = [...list.querySelectorAll("[data-dot]")];
    let frame = 0;

    const update = () => {
      frame = 0;
      const first = dots[0].getBoundingClientRect().top;
      const last = dots[dots.length - 1].getBoundingClientRect().top;
      const vh = window.innerHeight;
      // Stacked: the line follows a reading point down the page. Side by side: it fills as the row rises.
      const isStacked = last - first > 1;
      const raw = isStacked ? (vh * 0.6 - first) / (last - first) : (vh * 0.8 - first) / (vh * 0.45);
      const progress = Math.min(1, Math.max(0, raw));
      list.style.setProperty("--progress", progress.toFixed(3));
      setActive(Math.floor(progress * (dots.length - 1) + 0.1));
    };
    const requestUpdate = () => {
      frame ||= requestAnimationFrame(update);
    };

    requestUpdate();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <>
      <style>{STYLES}</style>
      <ol ref={listRef} className="mx-auto mt-10 grid max-w-xs auto-rows-fr gap-5 lg:max-w-4xl lg:grid-cols-3 lg:gap-4">
        {steps.map((step, i) => {
          const Scene = SCENES[i];
          const isActive = i === active;
          const isReached = i <= active;
          return (
            <li key={step.title} className="relative isolate min-w-0 pl-7 lg:pt-8 lg:pl-0">
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className="absolute top-7.5 left-1.25 h-[calc(100%+1.25rem)] w-0.5 rounded-full bg-white/10 lg:top-1.25 lg:left-1/2 lg:h-0.5 lg:w-[calc(100%+1rem)]"
                >
                  <span
                    style={{ "--index": i } as CSSProperties}
                    className="hiw-line absolute inset-0 rounded-full bg-brand-soft shadow-[0_0_12px_1px] shadow-brand"
                  />
                </span>
              )}
              {/* On desktop a short stem ties each point on the line to its card. */}
              <span
                aria-hidden
                className={`absolute top-3 left-1/2 hidden h-5 w-px -translate-x-1/2 transition-colors duration-700 motion-reduce:transition-none lg:block ${
                  isReached ? "bg-brand-soft/60" : "bg-white/10"
                }`}
              />
              <span
                data-dot
                aria-hidden
                className={`absolute top-6 left-0 size-3 rounded-full border transition-[background-color,border-color,box-shadow] duration-700 motion-reduce:transition-none lg:top-0 lg:left-1/2 lg:-translate-x-1/2 ${
                  isReached
                    ? "border-brand-soft bg-brand shadow-[0_0_14px_2px] shadow-brand/70"
                    : "border-white/20 bg-background"
                }`}
              />

              <div className="group relative h-full transition-transform duration-500 ease-out motion-safe:hover:-translate-y-1.5">
                <div
                  aria-hidden
                  className={`absolute -inset-2 -z-10 rounded-4xl bg-brand/30 blur-2xl transition-opacity duration-1000 motion-reduce:transition-none ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
                <div
                  className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-card/80 bg-linear-to-b from-white/6 to-white/1 backdrop-blur-md transition-colors duration-700 group-hover:border-brand-soft/40 motion-reduce:transition-none ${
                    isActive ? "border-brand-soft/30" : "border-white/10"
                  }`}
                >
                  <Stage>
                    <Scene />
                  </Stage>
                  <div className="p-4">
                    <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-1.5 text-base font-medium">{step.title}</h3>
                    <p className="mt-1 text-sm leading-5 text-muted-foreground">{step.body}</p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}

// Holds a scene, and plays it only while it's on screen. The minimum height keeps the chat
// scene from being cut off on very narrow phones.
function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      data-playing={isVisible}
      className="relative aspect-[300/160] min-h-36 overflow-hidden border-b border-white/8 bg-[#0d0a17] bg-radial-[at_70%_0%] from-brand/20 to-transparent to-65% select-none"
    >
      {children}
    </div>
  );
}

/* ---------- Timelines ---------- */

// Each part of a scene starts and ends at a percentage of the loop, then holds until the loop fades.
type Effect = "fade" | "draw" | "grow" | "type" | "caret";
type Timeline = Record<string, [effect: Effect, start: number, end: number, hideAt?: number]>;

const FROM: Record<Effect, string> = {
  fade: "opacity:0",
  draw: "opacity:0;stroke-dashoffset:1",
  grow: "opacity:1;transform:scaleX(0)",
  type: "opacity:1;clip-path:inset(0 100% 0 0)",
  caret: "opacity:1;transform:translateX(-100%)",
};
const TO: Record<Effect, string> = {
  fade: "opacity:1",
  draw: "opacity:1;stroke-dashoffset:0",
  grow: "opacity:1;transform:scaleX(1)",
  type: "opacity:1;clip-path:inset(0 0 0 0)",
  caret: "opacity:1;transform:translateX(0)",
};

const animate = (name: string, seconds: number, easing: string, frames: string) =>
  `@keyframes hiw-${name}{${frames}}.hiw-${name}{animation:hiw-${name} ${seconds}s ${easing} infinite paused}`;

const parts = (seconds: number, timeline: Timeline) =>
  Object.entries(timeline)
    .map(([name, [effect, start, end, hideAt = 94]]) => {
      // A drawn line is hidden until it starts, or its round cap would show as a dot.
      const appear = effect === "draw" ? `${start + 0.1}%{opacity:1}` : "";
      return animate(
        name,
        seconds,
        "linear",
        `0%,${start}%{${FROM[effect]}}${appear}${end}%,${hideAt}%{${TO[effect]}}${hideAt + 3}%,100%{${TO[effect]};opacity:0}`
      );
    })
    .join("");

// A cursor's stops. It eases between them, and fades with the loop so the jump back isn't seen.
const cursor = (name: string, seconds: number, stops: [percent: number, x: number, y: number][]) =>
  animate(
    name,
    seconds,
    "ease-in-out",
    stops
      .map(([percent, x, y]) => {
        const opacity = percent === 0 || percent === 100 ? 0 : 1;
        return `${percent}%{transform:translate(${x}px,${y}px);opacity:${opacity}}`;
      })
      .join("")
  );

const STYLES = `.hiw-grow{transform-box:fill-box;transform-origin:left}@media (prefers-reduced-motion:no-preference){${[
  ".hiw-line{transform:scaleY(clamp(0,var(--progress,0)*2 - var(--index),1));transform-origin:top;transition:transform .7s ease-out}",
  "@media (min-width:64rem){.hiw-line{transform:scaleX(clamp(0,var(--progress,0)*2 - var(--index),1));transform-origin:left}}",

  // 1. The prompt is typed and sent, then the same input listens instead.
  parts(13, {
    "typed": ["type", 5, 30, 34],
    "typed-caret": ["caret", 5, 30, 34],
    "bubble": ["fade", 36, 40],
    "thinking": ["fade", 45, 49],
    "voice": ["fade", 56, 60],
  }),
  animate("wave", 1.6, "ease-in-out", "0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}"),
  animate("pulse", 2.6, "ease-out", "0%{transform:scale(1);opacity:.6}80%,100%{transform:scale(1.9);opacity:0}"),
  animate("dot", 1.8, "ease-in-out", "0%,100%{opacity:.3}50%{opacity:1}"),

  // 2. Shapes are drawn one by one, and each gets its line in the doc.
  parts(15, {
    "signup": ["draw", 4, 13],
    "signup-text": ["fade", 10, 13],
    "doc1": ["fade", 6, 9],
    "doc1-line": ["grow", 9, 15],
    "to-invited": ["draw", 15, 19],
    "invited": ["draw", 21, 31],
    "invited-text": ["fade", 28, 31],
    "doc2": ["fade", 23, 26],
    "doc2-line": ["grow", 26, 32],
    "to-join": ["draw", 34, 38],
    "join": ["draw", 40, 49],
    "join-text": ["fade", 46, 49],
    "doc3": ["fade", 42, 45],
    "doc3-line": ["grow", 45, 51],
    "to-create": ["draw", 53, 57],
    "create": ["draw", 59, 68],
    "create-text": ["fade", 65, 68],
    "doc4": ["fade", 61, 64],
    "doc4-line": ["grow", 64, 70],
  }),
  cursor("draw-cursor", 15, [
    [0, 80, 6], [4, 16, 10], [13, 96, 34], [15, 57, 34], [19, 57, 50], [21, 20, 72], [31, 92, 78], [34, 97, 75],
    [38, 116, 75], [40, 118, 64], [49, 180, 86], [53, 57, 98], [57, 57, 122], [59, 20, 126], [68, 96, 131],
    [94, 118, 108], [98, 118, 108], [100, 118, 108],
  ]),

  // 3. Maya tidies the canvas, the agent handles a request, and Leo edits the doc.
  animate(
    "dragged",
    15,
    "ease-in-out",
    "0%{transform:translate(60px,10px);opacity:0}3%,8%{transform:translate(60px,10px);opacity:1}22%,94%{transform:none;opacity:1}97%,100%{transform:none;opacity:0}"
  ),
  parts(15, {
    "link": ["draw", 24, 28],
    "request": ["fade", 30, 34],
    "to-email": ["draw", 40, 45],
    "email": ["draw", 47, 57],
    "email-text": ["fade", 54, 57],
    "note": ["fade", 64, 68],
    "note-line": ["grow", 68, 75],
  }),
  cursor("maya", 15, [
    [0, 146, 76], [3, 146, 76], [8, 146, 76], [22, 86, 66], [34, 114, 22], [60, 124, 10], [94, 114, 14],
    [98, 114, 14], [100, 114, 14],
  ]),
  cursor("agent", 15, [
    [0, 136, 92], [3, 136, 92], [36, 136, 92], [40, 62, 78], [45, 92, 101], [47, 96, 90], [57, 182, 110],
    [68, 138, 54], [98, 138, 54], [100, 138, 54],
  ]),
  cursor("leo", 15, [
    [0, 246, 50], [3, 246, 50], [30, 236, 64], [60, 216, 88], [68, 244, 94], [75, 258, 108], [94, 252, 114],
    [98, 252, 114], [100, 252, 114],
  ]),

  "[data-playing=true] [class*=hiw-]{animation-play-state:running}",
].join("")}}`;

/* ---------- Scenes ---------- */

const PROMPT = "Map out our onboarding flow";
const WAVE = [8, 14, 20, 12, 18, 24, 14, 20, 10, 16, 22, 12, 8];

function ChatScene() {
  return (
    <div className="flex h-full flex-col p-3 text-xs">
      <div className="flex items-center gap-2 font-medium text-white/90">
        <span className="size-2 rounded-full bg-brand-soft shadow-[0_0_8px] shadow-brand-soft" />
        Nexora Agent
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5">
        <span className="hiw-bubble self-end rounded-xl rounded-br-sm bg-primary px-3 py-1.5 text-primary-foreground">
          {PROMPT}
        </span>
        <span className="hiw-thinking flex items-center gap-1 self-start rounded-xl rounded-bl-sm bg-white/8 px-3 py-1.5 text-white/60">
          Thinking
          {[0, 0.3, 0.6].map((delay) => (
            <span key={delay} className="hiw-dot size-1 rounded-full bg-brand-soft" style={{ animationDelay: `${delay}s` }} />
          ))}
        </span>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-brand-soft/25 bg-white/5 p-1.5 pl-3">
        <div className="relative h-6 min-w-0 flex-1">
          {/* Only seen while it's being typed, so the finished picture shows the voice input. */}
          <span className="hiw-typed absolute top-1 left-0 whitespace-nowrap text-white/90 opacity-0">{PROMPT}</span>
          <span className="absolute top-1 left-0 overflow-hidden pr-0.5 whitespace-nowrap">
            <span className="invisible">{PROMPT}</span>
            <span className="hiw-typed-caret absolute inset-0 border-r-2 border-brand-soft opacity-0" />
          </span>
          <span className="hiw-voice absolute inset-0 flex items-center gap-0.75">
            {WAVE.map((height, i) => (
              <span
                key={i}
                className="hiw-wave w-0.75 rounded-full bg-brand-soft"
                style={{ height, animationDelay: `${i * -0.23}s` }}
              />
            ))}
            <span className="ml-2 text-white/50">Listening</span>
          </span>
        </div>
        <span className="relative flex size-6 shrink-0 items-center justify-center text-brand-soft">
          <span className="hiw-voice absolute inset-0">
            <span className="hiw-pulse absolute inset-0 rounded-full bg-brand/60" />
            <span className="absolute inset-0 rounded-full bg-brand/40" />
          </span>
          <Mic className="relative size-3.5" />
        </span>
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <ArrowUp className="size-3.5" />
        </span>
      </div>
    </div>
  );
}

function DrawScene() {
  const docSteps = ["Sign up", "Check invite", "Join the team", "Start a team"];
  return (
    <Board>
      <Shape name="signup" x={18} y={10} width={78} label="Sign up" />
      <Connector name="to-invited" d="M57 34V50L53 45L57 50L61 45" />
      <polygon points="57,52 97,75 57,98 17,75" {...stroke} className="hiw-invited fill-brand/30 stroke-brand-soft" />
      <Label name="invited-text" x={57} y={79}>Invited?</Label>
      <Connector name="to-join" d="M97 75H116L111 71L116 75L111 79" />
      <text x={107} y={67} textAnchor="middle" className="hiw-join-text fill-brand-soft text-[10px]">Yes</text>
      <Shape name="join" x={118} y={63} width={70} label="Join team" />
      <Connector name="to-create" d="M57 98V122L53 117L57 122L61 117" />
      <text x={64} y={113} className="hiw-create-text fill-brand-soft text-[10px]">No</text>
      <Shape name="create" x={18} y={124} width={78} label="Start team" />

      <DocPage />
      {docSteps.map((step, i) => (
        <g key={step}>
          <text x={206} y={44 + i * 29} className={`hiw-doc${i + 1} fill-white/90 text-[11px]`}>
            {i + 1}. {step}
          </text>
          <DocLine name={`doc${i + 1}-line`} y={51 + i * 29} width={i % 2 ? 62 : 80} />
        </g>
      ))}

      <Cursor name="draw-cursor" label="Agent" at={[118, 108]} tone="agent" />
    </Board>
  );
}

function TeamScene() {
  return (
    <Board>
      <Shape x={20} y={8} width={84} label="Sign up" />
      <Connector name="link" d="M62 32V50L58 45L62 50L66 45" />
      <g className="hiw-dragged">
        <Shape x={20} y={52} width={84} label="Set up team" />
      </g>
      <Connector name="to-email" d="M62 76V101H92L87 97L92 101L87 105" />
      <Shape name="email" x={94} y={89} width={94} label="Welcome email" />

      <g className="hiw-request">
        <rect x={10} y={126} width={178} height={24} rx={12} className="fill-brand/20 stroke-brand-soft/30" />
        <text x={22} y={142} className="fill-white/90 text-[11px]">Add a welcome email</text>
        <circle cx={176} cy={138} r={8} className="fill-primary" />
        <path d="M176 141.5V134.5M173 137.5L176 134.5L179 137.5" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-primary-foreground" />
      </g>

      <DocPage />
      <DocLine y={34} width={82} />
      <DocLine y={43} width={66} />
      <text x={206} y={67} className="fill-white/90 text-[11px]">Sign up</text>
      <DocLine y={74} width={74} />
      <text x={206} y={100} className="hiw-note fill-white/90 text-[11px]">Welcome email</text>
      <DocLine name="note-line" y={107} width={80} />

      <Cursor name="maya" label="Maya" at={[114, 14]} tone="amber" />
      <Cursor name="agent" label="Agent" at={[138, 54]} tone="agent" />
      <Cursor name="leo" label="Leo" at={[252, 114]} tone="soft" />
    </Board>
  );
}

/* ---------- Scene pieces ---------- */

const stroke = { pathLength: 1, strokeDasharray: 1, strokeWidth: 1.5 };

// A dotted canvas on the left, with room for a doc on the right.
function Board({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 300 160" className="absolute inset-0 size-full overflow-visible bg-[radial-gradient(circle,rgb(184_162_255/0.14)_1px,transparent_1px)] bg-size-[16px_16px]">
      {children}
    </svg>
  );
}

function DocPage() {
  return (
    <>
      <rect x={196} y={-20} width={106} height={200} className="fill-[#151024] stroke-brand-soft/20" />
      <text x={206} y={23} className="fill-white font-heading text-[13px] font-semibold">Onboarding</text>
    </>
  );
}

function DocLine({ name, y, width }: { name?: string; y: number; width: number }) {
  return (
    <rect x={206} y={y} width={width} height={4} rx={2} className={`fill-brand-soft/30 ${name ? `hiw-grow hiw-${name}` : ""}`} />
  );
}

function Label({ name, x, y, children }: { name?: string; x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" className={`fill-white text-[11px] font-medium ${name ? `hiw-${name}` : ""}`}>
      {children}
    </text>
  );
}

// With a name, the box is drawn during the loop; without one it's already there.
function Shape({ name, x, y, width, label }: { name?: string; x: number; y: number; width: number; label: string }) {
  return (
    <>
      <rect x={x} y={y} width={width} height={24} rx={7} {...stroke} className={`fill-brand/20 stroke-brand ${name ? `hiw-${name}` : ""}`} />
      <Label name={name && `${name}-text`} x={x + width / 2} y={y + 16}>{label}</Label>
    </>
  );
}

function Connector({ name, d }: { name: string; d: string }) {
  return <path d={d} {...stroke} strokeLinecap="round" strokeLinejoin="round" className={`fill-none stroke-brand-soft hiw-${name}`} />;
}

const TONES = {
  agent: ["fill-brand", "fill-white"],
  amber: ["fill-primary", "fill-primary-foreground"],
  soft: ["fill-brand-soft", "fill-[#1a0f3d]"],
};

// `at` is where the cursor rests when nothing moves; the loop's own position replaces it.
function Cursor({ name, label, at, tone }: { name: string; label: string; at: [number, number]; tone: keyof typeof TONES }) {
  const [background, text] = TONES[tone];
  const width = label.length * 6 + 12;
  return (
    <g transform={`translate(${at[0]} ${at[1]})`} className={`hiw-${name}`}>
      <path d="M0 0V14L4 10.5L9.5 10Z" strokeWidth={1} className={`${background} stroke-[#0d0a17]`} />
      <rect x={9} y={12} width={width} height={16} rx={5} className={background} />
      <text x={9 + width / 2} y={23.5} textAnchor="middle" className={`${text} text-[10px] font-semibold`}>{label}</text>
    </g>
  );
}
