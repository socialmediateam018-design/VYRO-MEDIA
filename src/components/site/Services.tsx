import { ArrowUpRight, Check } from "lucide-react";
import type { ContentMap, Service } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";
import { ServiceIcon, WhatsAppIcon } from "../icons";
import { Container, Eyebrow, Section, SectionHeading } from "./ui";

export default function Services({ services, c }: { services: Service[]; c: ContentMap }) {
  return (
    <Section id="services" aria-label="Services" className="overflow-hidden">
      <div className="glow-blob left-[-20%] top-[20%] h-[600px] w-[600px] opacity-50" aria-hidden="true" />
      <Container className="relative">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <Eyebrow index="02">What we do</Eyebrow>
            <SectionHeading before="Services built for" accent="real results." className="mt-6" />
          </div>
          <p className="reveal text-lg leading-relaxed text-muted">
            {services.length} ways we help brands grow — from content and ads to automation and custom tech.
            Pick one, or let us build the full system.
          </p>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const wa = whatsappLink(c.whatsapp_number, `Hi VYRO MEDIA, I'm interested in ${s.title}. Can we talk?`);
            return (
              <article
                key={s.id}
                id={`service-${i + 1}`}
                className="glass spotlight relative reveal flex flex-col rounded-[20px] p-7"
                style={{ ["--d" as string]: `${(i % 3) * 80}ms` }}
              >
                <div className="flex items-start justify-between">
                  <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-xl border border-line bg-white/[0.03] text-accent-soft">
                    <ServiceIcon name={s.icon} className="h-5 w-5" />
                  </span>
                </div>
                <h3 className="font-display mt-8 text-[22px] font-bold leading-tight text-white">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.description}</p>
                {s.benefits.length ? (
                  <ul className="mt-5 space-y-2">
                    {s.benefits.map((b) => (
                      <li key={b} className="flex gap-2.5 text-[14px] text-body">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-auto flex items-center gap-2 pt-7">
                  <a
                    href="#contact"
                    data-enquire={s.title}
                    className="btn btn-secondary btn-sm flex-1"
                    aria-label={`Enquire about ${s.title}`}
                  >
                    Enquire <ArrowUpRight className="btn-arrow h-4 w-4" />
                  </a>
                  {wa ? (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid h-[42px] w-[42px] place-items-center rounded-full border border-line text-white transition-colors hover:border-accent-soft hover:bg-accent"
                      aria-label={`WhatsApp us about ${s.title}`}
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
