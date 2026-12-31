import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HeroPreview } from "./_components/HeroPreview";
import { HowItWorks } from "./_components/HowItWorks";
import { StartButton } from "./_components/StartButton";
import { PricingPlans } from "@/components/PricingPlans";
import { AUDIENCES, STEPS, SURFACES } from "./_data/landing";

// Public for everyone, signed in or not. The app itself starts at /dashboard.
export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Hero, over the isometric pattern taken from the Nexora logo */}
      <section className="iso-bg px-6 pt-10 pb-24 md:px-10 md:pt-16">
        <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <SectionLabel>Early access</SectionLabel>

          <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">
            A <span className="text-primary">home base</span> for whatever
            you&apos;re building
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Chat with an AI agent that draws on your canvas and writes your
            docs, while your whole team works alongside it in real time.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <StartButton label="Start building free" />
            <Button asChild size="lg" variant="outline" className="text-base">
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>
        </div>

        <HeroPreview />
      </section>

      {/* Social proof — short and factual since there's no real customer logos yet at early access */}
      <section className="border-t border-white/10 px-6 py-10 md:px-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-sm text-muted-foreground">
            Built for teams who sketch first and write specs second
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm text-muted-foreground/70">
            {AUDIENCES.map((audience) => (
              <span key={audience}>{audience}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Canvas + docs + team — the proof that this is a "workspace," not just a canvas app.
          The rows' copy lives in _data/landing.ts. */}
      <section
        id="product"
        className="border-t border-white/10 px-6 py-24 md:px-10"
      >
        <div className="mx-auto max-w-5xl">
          <div className="max-w-xl">
            <SectionLabel>01 · Surfaces</SectionLabel>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              One agent, one workspace, your whole team
            </h2>
            <p className="mt-4 text-muted-foreground">
              Nexora isn&apos;t another AI diagram generator. The same agent
              reasons across your canvas and your docs, turning a rough sketch
              into a written spec without you copying anything by hand. And your
              team is right there with you.
            </p>
          </div>

          <div className="mt-16 flex flex-col gap-20">
            {SURFACES.map(({ icon: Icon, visual: Visual, ...surface }, i) => (
              <SurfaceRow
                key={surface.title}
                reverse={i % 2 === 1}
                icon={<Icon className="size-5" />}
                visual={<Visual />}
                {...surface}
              />
            ))}
          </div>
        </div>
      </section>

      {/* How it works — sets expectations for the shape-by-shape drawing before the CTA */}
      <section
        id="how-it-works"
        className="border-t border-white/10 px-6 py-24 md:px-10"
      >
        <div className="mx-auto max-w-5xl">
          <SectionLabel>02 · The route</SectionLabel>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Watch it think, not just the result
          </h2>
          <HowItWorks steps={STEPS} />
        </div>
      </section>

      {/* Pricing: the same plans, prices and checkout as the pricing page, straight from Clerk */}
      <section
        id="pricing"
        className="border-t border-white/10 px-6 py-24 md:px-10"
      >
        <div className="mx-auto mb-12 max-w-5xl text-center">
          <SectionLabel>03 · Pricing</SectionLabel>
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Start free, upgrade when it clicks
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            Upgrade just yourself, or your whole team, billed per member.
          </p>
        </div>
        <PricingPlans />
      </section>

      {/* Closing CTA, back over the same pattern so the page opens and closes on it */}
      <section className="iso-bg border-t border-white/10 px-6 py-28 md:px-10">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <Image
            src="/brand/mascot-dark.png"
            alt=""
            width={40}
            height={40}
            className="opacity-80"
          />
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Give your workspace a collaborator
          </h2>
          <StartButton label="Get started free" />
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-muted-foreground md:px-10">
        © 2026 Nexora
      </footer>
    </div>
  );
}

function SurfaceRow({
  icon,
  title,
  description,
  bullets,
  reverse,
  visual,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  bullets: string[];
  reverse?: boolean;
  visual: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-10 md:flex-row md:items-center ${
        reverse ? "md:flex-row-reverse" : ""
      }`}
    >
      <div className="flex-1">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
          {icon}
        </div>
        <h3 className="mt-4 text-xl font-medium">{title}</h3>
        <p className="mt-2 text-muted-foreground">{description}</p>
        <ul className="mt-5 space-y-2.5">
          {bullets.map((bullet) => (
            <li
              key={bullet}
              className="flex items-start gap-2.5 text-sm text-muted-foreground"
            >
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              {bullet}
            </li>
          ))}
        </ul>
      </div>
      {/* Illustration for each surface */}
      <div className="flex-1">{visual}</div>
    </div>
  );
}

// Small eyebrow label above a heading.
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-primary/80">
      <span className="size-1.5 rotate-45 border border-primary/70" />
      {children}
    </p>
  );
}
