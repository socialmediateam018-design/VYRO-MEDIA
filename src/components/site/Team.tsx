import Image from "next/image";
import type { TeamMember } from "@/lib/types";
import { Container, Eyebrow, Section, SectionHeading } from "./ui";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function Team({ team }: { team: TeamMember[] }) {
  if (!team.length) return null;
  return (
    <Section id="team" aria-label="Our team" className="border-t border-line">
      <Container>
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <Eyebrow index="04">Our experts</Eyebrow>
            <SectionHeading before="The people behind" accent="your growth." className="mt-6" />
          </div>
          <p className="reveal text-lg leading-relaxed text-muted">
            A hands-on team that plans, creates and runs your marketing — you always know who is working on your brand.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:mx-auto lg:max-w-[920px]">
          {team.map((m, i) => (
            <article key={m.id} className="reveal group" style={{ ["--d" as string]: `${i * 120}ms` }}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] border border-line bg-raised">
                {m.photo_url ? (
                  <Image
                    src={m.photo_url}
                    alt={`${m.name}, ${m.designation} at VYRO MEDIA`}
                    fill
                    sizes="(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover grayscale-[35%] transition-all duration-700 ease-vyro group-hover:scale-[1.03] group-hover:grayscale-0"
                    style={{ objectPosition: m.photo_position || "center top" }}
                  />
                ) : (
                  <div className="shimmer absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_35%,rgba(124,58,237,0.25),transparent_60%)]">
                    <span className="font-display text-7xl font-bold text-white/80">{initials(m.name)}</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-accent-soft/0 transition-colors duration-500 group-hover:border-accent-soft/60" />
                <span className="eyebrow absolute left-5 top-5 rounded-full border border-line bg-black/40 px-3 py-1 backdrop-blur">
                  0{i + 1}
                </span>
              </div>
              <h3 className="font-display mt-6 text-3xl font-bold text-white">{m.name}</h3>
              <p className="eyebrow mt-2 !text-accent-soft">{m.designation}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${m.name}'s expertise`}>
                {m.expertise.map((e) => (
                  <li key={e} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-body">
                    {e}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
