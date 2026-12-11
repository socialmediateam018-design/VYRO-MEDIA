import { ArrowRight } from "lucide-react";
import type { ContentMap } from "@/lib/types";
import { Container } from "./ui";

export default function Hero({ c, serviceNames }: { c: ContentMap; serviceNames: string[] }) {
  const title = c.hero_title || "WE BUILD BRANDS. WE CREATE";
  const highlight = c.hero_highlight || "GROWTH.";
  const words = title.split(/\s+/).filter(Boolean);
  const location = c.location ? ` — ${c.location}` : "";

  return (
    <>
      <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20">
        {/* background */}
        <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="glow-blob left-[-10%] top-[-10%] h-[620px] w-[620px]" aria-hidden="true" />
        <div className="glow-blob bottom-[-25%] right-[-10%] h-[720px] w-[720px] opacity-70" style={{ animationDelay: "-6s" }} aria-hidden="true" />
        <div className="pointer-events-none absolute right-[-180px] top-1/2 hidden -translate-y-1/2 md:block" aria-hidden="true">
          <div className="relative h-[640px] w-[640px]">
            <div className="orbit inset-0"><span /></div>
            <div className="orbit inset-[90px]" style={{ animationDuration: "28s", animationDirection: "reverse" }}><span /></div>
            <div className="orbit inset-[190px]" style={{ animationDuration: "20s" }}><span /></div>
            <div className="absolute inset-[260px] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.35),transparent_70%)] blur-md" />
          </div>
        </div>

        <Container className="relative">
          <p className="eyebrow reveal">
            <span className="text-accent-soft">( </span>
            {c.hero_eyebrow || "Digital Growth Agency"}
            {location}
            <span className="text-accent-soft"> )</span>
          </p>

          <h1 className="font-display h-hero mt-6 max-w-[14ch] font-bold uppercase text-white">
            {words.map((w, i) => (
              <span key={i}>
                <span className="word-mask">
                  <span style={{ ["--d" as string]: `${150 + i * 90}ms` }}>{w}</span>
                </span>{" "}
              </span>
            ))}
            <span className="word-mask">
              <span style={{ ["--d" as string]: `${150 + words.length * 90}ms` }}>
                <span className="accent-word reveal normal-case">{highlight.toLowerCase()}</span>
              </span>
            </span>
          </h1>

          <p className="reveal mt-8 max-w-xl text-lg leading-relaxed text-muted md:text-xl" style={{ ["--d" as string]: "500ms" }}>
            {c.hero_subtitle}
          </p>

          <div className="reveal mt-10 flex flex-wrap gap-4" style={{ ["--d" as string]: "650ms" }}>
            <a href="#contact" className="btn btn-primary" data-magnetic>
              Let&apos;s Work Together <ArrowRight className="btn-arrow h-4 w-4" />
            </a>
            <a href="#services" className="btn btn-secondary" data-magnetic>
              Explore Our Services
            </a>
          </div>

          <div className="reveal mt-16 flex items-center gap-3 text-muted" style={{ ["--d" as string]: "800ms" }} aria-hidden="true">
            <span className="relative flex h-9 w-6 justify-center rounded-full border border-line-strong pt-2">
              <span className="scroll-dot h-1.5 w-1.5 rounded-full bg-accent-soft" />
            </span>
            <span className="eyebrow">Scroll to explore</span>
          </div>
        </Container>
      </section>

      {/* Marquee strip */}
      <div className="marquee relative overflow-hidden border-y border-[rgba(167,139,250,0.3)] bg-accent py-4" aria-label="Our services">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
              {serviceNames.map((s) => (
                <li key={`${k}-${s}`} className="flex items-center whitespace-nowrap px-6 font-display text-lg font-bold uppercase tracking-tight text-white md:text-xl">
                  {s}
                  <span className="ml-12 text-white/60">✦</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </>
  );
}
