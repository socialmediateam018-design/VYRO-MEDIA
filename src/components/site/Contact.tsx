"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { ArrowRight, CheckCircle2, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import { whatsappLink } from "@/lib/utils";
import type { ContentMap } from "@/lib/types";
import { InstagramIcon, WhatsAppIcon } from "../icons";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(200),
  business_name: z.string().trim().max(150).optional().default(""),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,18}$/, "Please enter a valid phone number"),
  service: z.string().trim().min(1, "Please choose a service").max(150),
  message: z.string().trim().min(5, "Tell us a little about your project").max(3000),
});

type FormState = z.input<typeof schema>;
const EMPTY: FormState = { name: "", email: "", business_name: "", phone: "", service: "", message: "" };

const inputCls =
  "w-full rounded-xl border border-line bg-white/[0.03] px-4 py-3.5 text-[15px] text-white placeholder:text-white/30 outline-none transition-colors focus:border-accent-soft focus:bg-white/[0.05]";

export default function Contact({ c, services }: { c: ContentMap; services: string[] }) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const honeypot = useRef<HTMLInputElement>(null);
  const options = [...services, "Monthly package", "Not sure yet"];

  // Any element with data-enquire pre-selects the service in this form
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-enquire]");
      if (el?.dataset.enquire) {
        const value = el.dataset.enquire;
        setForm((f) => ({ ...f, service: value }));
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (honeypot.current?.value) {
      setStatus("done");
      return;
    }
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const fe: Partial<Record<keyof FormState, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof FormState;
        if (!fe[k]) fe[k] = issue.message;
      }
      setErrors(fe);
      return;
    }
    setStatus("sending");
    setServerError("");
    const { error } = await getBrowserClient().from("enquiries").insert(parsed.data);
    if (error) {
      setStatus("error");
      setServerError(
        error.message.includes("Too many") ? error.message : "Something went wrong while sending. Please try again or reach us on WhatsApp.",
      );
      return;
    }
    setStatus("done");
    setForm(EMPTY);
  }

  const wa = whatsappLink(c.whatsapp_number, "Hi VYRO MEDIA, I'd like to discuss a project.");
  const channels = [
    wa && { href: wa, label: "WhatsApp", value: "Chat with us", icon: WhatsAppIcon, external: true },
    c.contact_email && { href: `mailto:${c.contact_email}`, label: "Email", value: c.contact_email, icon: Mail, external: false },
    c.contact_phone && { href: `tel:${c.contact_phone.replace(/\s/g, "")}`, label: "Phone", value: c.contact_phone, icon: Phone, external: false },
    c.instagram_url && { href: c.instagram_url, label: "Instagram", value: "Follow our work", icon: InstagramIcon, external: true },
  ].filter(Boolean) as Array<{ href: string; label: string; value: string; icon: React.ComponentType<{ className?: string }>; external: boolean }>;

  const err = (k: keyof FormState) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 text-[13px] text-red-400">
        {errors[k]}
      </p>
    ) : null;

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr]">
      <div>
        <p className="eyebrow reveal">
          <span className="text-accent-soft">[ 08 ]</span> — Contact
        </p>
        <h2 className="font-display h-section reveal mt-6 font-bold text-white">
          Let&apos;s build something <span className="accent-word">great.</span>
        </h2>
        <p className="reveal mt-6 max-w-md text-lg leading-relaxed text-muted">
          Tell us about your business and goals. We&apos;ll get back to you with a clear plan — no pressure, no jargon.
        </p>
        <ul className="mt-10 space-y-3">
          {channels.map((ch) => (
            <li key={ch.label} className="reveal">
              <a
                href={ch.href}
                target={ch.external ? "_blank" : undefined}
                rel={ch.external ? "noopener noreferrer" : undefined}
                className="glass spotlight relative flex items-center gap-4 rounded-2xl px-5 py-4"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent-soft">
                  <ch.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="eyebrow block">{ch.label}</span>
                  <span className="text-white">{ch.value}</span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 text-muted" aria-hidden="true" />
              </a>
            </li>
          ))}
          {c.location ? (
            <li className="reveal flex items-center gap-3 px-1 pt-2 text-muted">
              <MapPin className="h-4 w-4 text-accent-soft" aria-hidden="true" /> {c.location}
            </li>
          ) : null}
        </ul>
      </div>

      <div className="reveal gradient-border relative rounded-[24px] p-6 md:p-10">
        {status === "done" ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center text-center" role="status">
            <CheckCircle2 className="h-14 w-14 text-accent-soft" aria-hidden="true" />
            <h3 className="font-display mt-6 text-3xl font-bold text-white">Enquiry received.</h3>
            <p className="mt-3 max-w-sm text-muted">Thank you! Our team will contact you shortly.</p>
            <button type="button" className="btn btn-secondary mt-8" onClick={() => setStatus("idle")}>
              Send another enquiry
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2" aria-label="Enquiry form">
            <div className="hidden" aria-hidden="true">
              <label>
                Website <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div>
              <label htmlFor="name" className="eyebrow mb-2 block">Name *</label>
              <input id="name" className={inputCls} value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your full name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="email" className="eyebrow mb-2 block">Email *</label>
              <input id="email" type="email" className={inputCls} value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@company.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
              {err("email")}
            </div>
            <div>
              <label htmlFor="business_name" className="eyebrow mb-2 block">Business name</label>
              <input id="business_name" className={inputCls} value={form.business_name} onChange={set("business_name")} autoComplete="organization" placeholder="Your business" />
            </div>
            <div>
              <label htmlFor="phone" className="eyebrow mb-2 block">Phone *</label>
              <input id="phone" type="tel" className={inputCls} value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+91 …" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
              {err("phone")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="service" className="eyebrow mb-2 block">Service required *</label>
              <select id="service" className={`${inputCls} appearance-none`} value={form.service} onChange={set("service")} aria-invalid={!!errors.service} aria-describedby={errors.service ? "service-error" : undefined}>
                <option value="" className="bg-raised">Select a service</option>
                {form.service && !options.includes(form.service) ? (
                  <option value={form.service} className="bg-raised">{form.service}</option>
                ) : null}
                {options.map((s) => (
                  <option key={s} value={s} className="bg-raised">{s}</option>
                ))}
              </select>
              {err("service")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className="eyebrow mb-2 block">Message *</label>
              <textarea id="message" rows={5} className={`${inputCls} resize-y`} value={form.message} onChange={set("message")} placeholder="Tell us about your goals, timeline and budget" aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} />
              {err("message")}
            </div>
            {status === "error" ? (
              <p className="sm:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300" role="alert">
                {serverError}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
                {status === "sending" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send enquiry <ArrowRight className="btn-arrow h-4 w-4" />
                  </>
                )}
              </button>
              {wa ? (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  <WhatsAppIcon className="h-4 w-4" /> WhatsApp instead
                </a>
              ) : null}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
