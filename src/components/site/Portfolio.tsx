import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import type { ContentMap, PortfolioItem } from "@/lib/types";
import { Container, Eyebrow, Section } from "./ui";

export default function Portfolio({ items, c }: { items: PortfolioItem[]; c: ContentMap }) {
  const title = c.portfolio_title || "OUR WORK IS COMING SOON.";
  const parts = title.trim().split(/\s+/);
  const accent = parts.slice(-2).join(" ");
  const before = parts.slice(0, -2).join(" ");

  return (
    <Section id="work" aria-label="Portfolio" className="border-t border-line overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <Container className="relative">
        <Eyebrow index="05">Portfolio</Eyebrow>

        {items.length === 0 ? (
          <div className="mt-6 grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h2 className="font-display h-section reveal font-bold uppercase text-white">
                {before} <span className="accent-word normal-case">{accent.toLowerCase()}</span>
              </h2>
              <p className="reveal mt-6 max-w-lg text-lg leading-relaxed text-muted">{c.portfolio_text}</p>
              <a href="#contact" className="reveal btn btn-primary mt-10">
                Be our next success story <ArrowUpRight className="btn-arrow h-4 w-4" />
              </a>
            </div>
            <div className="reveal relative h-[360px] md:h-[440px]" aria-hidden="true">
              <div className="glass shimmer absolute left-0 top-6 h-[62%] w-[58%] -rotate-6 rounded-[20px]" />
              <div className="glass shimmer absolute right-0 top-0 h-[54%] w-[48%] rotate-3 rounded-[20px]" style={{ animationDelay: "-1s" }} />
              <div className="gradient-border shimmer absolute bottom-0 left-[22%] h-[52%] w-[56%] rounded-[20px]">
                <div className="flex h-full flex-col justify-end p-6">
                  <span className="eyebrow">Case study 01</span>
                  <span className="font-display mt-2 text-2xl font-bold text-white/80">Loading something great…</span>
                </div>
              </div>
              <div className="glow-blob left-1/3 top-1/4 h-60 w-60 opacity-60" />
            </div>
          </div>
        ) : (
          <>
            <h2 className="font-display h-section reveal mt-6 font-bold text-white">
              Selected <span className="accent-word">work.</span>
            </h2>
            <div className="mt-14 columns-1 gap-5 sm:columns-2 lg:columns-3">
              {items.map((p, i) => (
                <article key={p.id} className="reveal group mb-5 break-inside-avoid" style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}>
                  <div className="relative overflow-hidden rounded-[20px] border border-line bg-raised">
                    {p.media_url ? (
                      p.media_type === "video" ? (
                        <video src={p.media_url} className="w-full" controls preload="none" playsInline aria-label={p.title} />
                      ) : (
                        <Image
                          src={p.media_url}
                          alt={p.title}
                          width={800}
                          height={600}
                          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                          className="h-auto w-full transition-transform duration-700 ease-vyro group-hover:scale-[1.04]"
                        />
                      )
                    ) : (
                      <div className="grid aspect-[4/3] place-items-center text-muted">
                        <Play className="h-8 w-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="mt-4">
                    <p className="eyebrow">
                      {p.category}
                      {p.client ? ` · ${p.client}` : ""}
                    </p>
                    <h3 className="font-display mt-1.5 text-xl font-bold text-white">
                      {p.link_url ? (
                        <a href={p.link_url} target="_blank" rel="noopener noreferrer" className="hover:text-accent-soft">
                          {p.title} <ArrowUpRight className="inline h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : (
                        p.title
                      )}
                    </h3>
                    {p.description ? <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.description}</p> : null}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </Container>
    </Section>
  );
}
