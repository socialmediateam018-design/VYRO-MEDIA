import { Compass, Eye, Target } from "lucide-react";
import type { ContentMap } from "@/lib/types";
import { Container, Eyebrow, Section } from "./ui";

const STRIKES = ["Not just another agency.", "Not just posts and likes.", "Not random ad spend."];

export default function About({ c }: { c: ContentMap }) {
  const cards = [
    { icon: Target, title: "Mission", text: c.mission },
    { icon: Eye, title: "Vision", text: c.vision },
    { icon: Compass, title: "Approach", text: c.approach },
  ];
  return (
    <Section id="about" aria-label="About VYRO MEDIA">
      <Container>
        <Eyebrow index="01">About VYRO</Eyebrow>

        <div className="reveal mt-10">
          <ul className="space-y-2">
            {STRIKES.map((s, i) => (
              <li key={s} className="font-display text-2xl font-semibold text-white/35 md:text-4xl">
                <span className="strike" style={{ ["--d" as string]: `${300 + i * 350}ms` }}>
                  {s}
                </span>
              </li>
            ))}
          </ul>
          <h2 className="font-display h-section mt-6 font-bold text-white">
            We build <span className="accent-word">growth systems</span> for brands.
          </h2>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
          <p className="reveal text-lg leading-relaxed text-body md:text-xl">{c.about_intro}</p>
          <p className="reveal eyebrow md:text-right">Strategy · Creativity · Growth</p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {cards.map((card, i) => (
            <article
              key={card.title}
              className="glass spotlight relative reveal rounded-[20px] p-8"
              style={{ ["--d" as string]: `${i * 90}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-white/[0.03] text-accent-soft">
                  <card.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="eyebrow">0{i + 1}</span>
              </div>
              <h3 className="font-display mt-8 text-2xl font-bold text-white">{card.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{card.text}</p>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
