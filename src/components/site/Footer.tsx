import { Mail, MapPin, Phone } from "lucide-react";
import type { ContentMap } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";
import { InstagramIcon, WhatsAppIcon } from "../icons";
import { LogoBadge, NAV_LINKS } from "./brand";
import { Container } from "./ui";

function SocialIcon({ label }: { label: string }) {
  if (label === "Instagram") return <InstagramIcon className="h-4 w-4" />;
  return <span className="font-mono text-[11px] font-bold">{label.slice(0, 2).toUpperCase()}</span>;
}

export default function Footer({ c, services }: { c: ContentMap; services: string[] }) {
  const socials = [
    { label: "Instagram", href: c.instagram_url },
    { label: "Facebook", href: c.facebook_url },
    { label: "LinkedIn", href: c.linkedin_url },
    { label: "YouTube", href: c.youtube_url },
    { label: "X", href: c.x_url },
  ].filter((s) => s.href);
  const wa = whatsappLink(c.whatsapp_number, "Hi VYRO MEDIA!");

  return (
    <footer className="relative overflow-hidden border-t border-line pt-20">
      <Container>
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <LogoBadge size={140} className="shadow-[0_0_60px_-10px_var(--accent-glow)]" />
            <p className="font-display mt-6 text-2xl font-bold text-white">
              Strategy. Creativity. <span className="accent-word is-visible">Growth.</span>
            </p>
            {socials.length ? (
              <ul className="mt-6 flex gap-2" aria-label="Social media">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full border border-line text-white transition-colors hover:border-accent-soft hover:bg-accent">
                      <SocialIcon label={s.label} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow">Navigate</p>
            <ul className="mt-5 space-y-2.5">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-muted transition-colors hover:text-white">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow">Services</p>
            <ul className="mt-5 space-y-2.5">
              {services.slice(0, 8).map((s, i) => (
                <li key={s}>
                  <a href={`#service-${i + 1}`} className="text-muted transition-colors hover:text-white">{s}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow">Contact</p>
            <ul className="mt-5 space-y-3 text-muted">
              {wa ? (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-white"><WhatsAppIcon className="h-4 w-4 text-accent-soft" /> WhatsApp</a>
                </li>
              ) : null}
              {c.contact_email ? (
                <li>
                  <a href={`mailto:${c.contact_email}`} className="flex items-center gap-2.5 hover:text-white"><Mail className="h-4 w-4 text-accent-soft" /> {c.contact_email}</a>
                </li>
              ) : null}
              {c.contact_phone ? (
                <li>
                  <a href={`tel:${c.contact_phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 hover:text-white"><Phone className="h-4 w-4 text-accent-soft" /> {c.contact_phone}</a>
                </li>
              ) : null}
              {c.location ? (
                <li className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-accent-soft" /> {c.location}</li>
              ) : null}
              <li>
                <a href="#contact" className="btn btn-primary btn-sm mt-2">Start a project</a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <div className="mt-20 select-none px-4 text-center" aria-hidden="true">
        <p className="font-display whitespace-nowrap text-[12.5vw] font-bold leading-[0.85] text-transparent [-webkit-text-stroke:1px_rgba(167,139,250,0.35)]">
          VYRO MEDIA
        </p>
      </div>
      <Container className="flex flex-col gap-3 border-t border-line py-6 text-sm text-muted md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} VYRO MEDIA. All rights reserved.</p>
        <p className="eyebrow">Strategy. Creativity. Growth.</p>
      </Container>
    </footer>
  );
}
