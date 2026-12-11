import { ArrowRight, Check, Sparkles } from "lucide-react";
import type { ContentMap, Package } from "@/lib/types";
import { cn, formatINR, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "../icons";
import { Container, Eyebrow, Section, SectionHeading } from "./ui";

function WaButton({ number, text, label }: { number?: string; text: string; label: string }) {
  const wa = whatsappLink(number, text);
  if (!wa) return null;
  return (
    <a
      href={wa}
      target="_blank"
      rel="noopener noreferrer"
      className="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full border border-line text-white transition-colors hover:border-accent-soft hover:bg-accent"
      aria-label={label}
    >
      <WhatsAppIcon className="h-5 w-5" />
    </a>
  );
}

export default function Pricing({ packages, c }: { packages: Package[]; c: ContentMap }) {
  const plans = packages.filter((p) => p.kind === "package");
  const consult = packages.find((p) => p.kind === "consultation");

  return (
    <Section id="pricing" aria-label="Monthly packages" className="border-t border-line overflow-hidden">
      <div className="glow-blob left-1/2 top-[30%] h-[700px] w-[700px] -translate-x-1/2 opacity-40" aria-hidden="true" />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow index="06" className="justify-center">Monthly packages</Eyebrow>
          <SectionHeading before="Simple plans." accent="Serious growth." className="mt-6" />
          <p className="reveal mt-6 text-lg text-muted">
            Billed monthly. These are monthly plans, not one-time payments — scale up or down as you grow.
          </p>
        </div>

        <div className="mt-16 grid items-stretch gap-6 lg:grid-cols-3">
          {plans.map((p, i) => (
            <article
              key={p.id}
              className={cn(
                "reveal spotlight relative flex flex-col rounded-[24px] p-8",
                p.is_featured ? "gradient-border lg:-my-4 lg:py-12 shadow-[0_30px_80px_-40px_var(--accent-glow)]" : "glass",
              )}
              style={{ ["--d" as string]: `${i * 100}ms` }}
            >
              {p.is_featured ? (
                <span className="eyebrow absolute -top-3 left-8 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 !text-white">
                  <Sparkles className="h-3 w-3" aria-hidden="true" /> Most popular
                </span>
              ) : null}
              <p className="eyebrow">{String(i + 1).padStart(2, "0")} / Plan</p>
              <h3 className="font-display mt-4 text-3xl font-bold text-white">{p.name}</h3>
              {p.tagline ? <p className="mt-2 text-muted">{p.tagline}</p> : null}
              <div className="mt-8 flex items-baseline gap-2">
                <span className="font-display text-[46px] font-bold leading-none text-white xl:text-[56px]">₹{formatINR(p.price)}</span>
                <span className="whitespace-nowrap font-mono text-sm text-muted">/ {p.period}</span>
              </div>
              {p.description ? <p className="mt-4 text-[15px] leading-relaxed text-body">{p.description}</p> : null}

              {p.features.length ? (
                <ul className="mt-7 space-y-3 border-t border-line pt-7">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3 text-[15px] text-body">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-soft" aria-hidden="true" /> {f}
                    </li>
                  ))}
                </ul>
              ) : null}
              {p.included.length ? (
                <div className="mt-7">
                  <p className="eyebrow">What&apos;s included</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {p.included.map((f) => (
                      <li key={f} className="rounded-full border border-line px-3 py-1.5 text-[13px] text-body">
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-auto flex gap-3 pt-9">
                <a
                  href="#contact"
                  data-enquire={`${p.name} package (₹${formatINR(p.price)}/${p.period})`}
                  className={cn("btn flex-1", p.is_featured ? "btn-primary" : "btn-secondary")}
                >
                  {p.cta_label || "Get Started"} <ArrowRight className="btn-arrow h-4 w-4" />
                </a>
                <WaButton
                  number={c.whatsapp_number}
                  text={`Hi VYRO MEDIA, I'm interested in the ${p.name} package (₹${formatINR(p.price)}/${p.period}).`}
                  label={`WhatsApp us about the ${p.name} package`}
                />
              </div>
            </article>
          ))}
        </div>

        {consult ? (
          <article id="consultation" className="reveal glass spotlight relative mt-16 grid gap-10 rounded-[24px] p-8 md:p-12 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="eyebrow">
                <span className="text-accent-soft">[ + ]</span> — Strategy consultation
              </p>
              <h3 className="font-display mt-5 text-4xl font-bold leading-tight text-white md:text-5xl">{consult.name}</h3>
              {consult.tagline ? <p className="mt-3 text-lg text-accent-soft">{consult.tagline}</p> : null}
              <p className="mt-4 leading-relaxed text-muted">{consult.description}</p>
              <div className="mt-8 flex items-baseline gap-2">
                {consult.price_prefix ? <span className="eyebrow">{consult.price_prefix}</span> : null}
                <span className="font-display text-5xl font-bold text-white">₹{formatINR(consult.price)}</span>
                <span className="font-mono text-sm text-muted">/ {consult.period}</span>
              </div>
              <div className="mt-8 flex gap-3">
                <a href="#contact" data-enquire={consult.name} className="btn btn-primary">
                  {consult.cta_label || "Book a Consultation"} <ArrowRight className="btn-arrow h-4 w-4" />
                </a>
                <WaButton
                  number={c.whatsapp_number}
                  text={`Hi VYRO MEDIA, I'd like to book a ${consult.name}.`}
                  label="WhatsApp us to book a consultation"
                />
              </div>
            </div>
            <ul className="grid content-center gap-3 sm:grid-cols-2">
              {consult.features.map((f, i) => (
                <li key={f} className="flex items-center gap-3 rounded-2xl border border-line bg-white/[0.02] px-4 py-4 text-[15px] text-body">
                  <span className="font-mono text-xs text-accent-soft">{String(i + 1).padStart(2, "0")}</span>
                  {f}
                </li>
              ))}
            </ul>
          </article>
        ) : null}
      </Container>
    </Section>
  );
}
