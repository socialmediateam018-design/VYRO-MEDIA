import { ArrowRight } from "lucide-react";
import type { WhyPoint } from "@/lib/types";
import { Container, Eyebrow, Section, SectionHeading } from "./ui";

export default function Why({ points }: { points: WhyPoint[] }) {
  return (
    <Section id="why" aria-label="Why choose VYRO MEDIA" className="border-t border-line">
      <Container>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <Eyebrow index="03">Why choose us</Eyebrow>
            <SectionHeading before="Why brands choose" accent="VYRO." className="mt-6" />
            <p className="reveal mt-6 max-w-md text-lg leading-relaxed text-muted">
              Creative work with a strategy behind it, and results you can actually measure.
            </p>
          </div>
          <ol className="border-t border-line">
            {points.map((p, i) => (
              <li
                key={p.id}
                className="reveal group grid grid-cols-[56px_1fr_auto] items-center gap-4 border-b border-line py-7 md:grid-cols-[80px_1fr_auto]"
                style={{ ["--d" as string]: `${i * 50}ms` }}
              >
                <span className="font-mono text-sm text-accent-soft md:text-base">{String(i + 1).padStart(2, "0")}</span>
                <div className="transition-transform duration-300 ease-vyro group-hover:translate-x-2">
                  <h3 className="font-display text-2xl font-bold text-white md:text-3xl">{p.title}</h3>
                  <p className="mt-1.5 text-muted">{p.description}</p>
                </div>
                <ArrowRight
                  className="h-5 w-5 -translate-x-2 text-accent-soft opacity-0 transition-all duration-300 ease-vyro group-hover:translate-x-0 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}
