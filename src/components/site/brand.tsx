import { cn } from "@/lib/utils";

export const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#why", label: "Why Us" },
  { href: "#team", label: "Team" },
  { href: "#work", label: "Work" },
  { href: "#pricing", label: "Pricing" },
  { href: "#gallery", label: "Gallery" },
  { href: "#contact", label: "Contact" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <a href="#top" className={cn("group flex items-center gap-2.5", className)} aria-label="VYRO MEDIA home">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-accent shadow-[0_0_24px_var(--accent-glow)]">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5l8 14 8-14" />
        </svg>
      </span>
      <span className="font-display text-[19px] font-bold tracking-tight text-white">
        VYRO<span className="ml-1 font-sans text-[11px] font-semibold tracking-[0.3em] text-muted">MEDIA</span>
      </span>
    </a>
  );
}

