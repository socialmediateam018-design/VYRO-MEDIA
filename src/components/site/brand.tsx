import Image from "next/image";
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

/** Monogram + wordmark, used in the navbar and admin. */
export function Logo({ className, href = "#top" }: { className?: string; href?: string }) {
  return (
    <a href={href} className={cn("group flex items-center gap-3", className)} aria-label="VYRO MEDIA home">
      <Image
        src="/brand/vyro-monogram.webp"
        alt=""
        width={345}
        height={235}
        priority
        className="h-7 w-auto drop-shadow-[0_0_12px_rgba(124,58,237,0.55)] transition-transform duration-500 ease-vyro group-hover:scale-105"
      />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-[0.32em] text-white">VYRO MEDIA</span>
        <span className="mt-1 hidden text-[8.5px] font-medium tracking-[0.28em] text-muted sm:block">STRATEGY. CREATIVITY. GROWTH.</span>
      </span>
    </a>
  );
}

/** Full circular badge logo. */
export function LogoBadge({ size = 160, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/vyro-logo.webp"
      alt="VYRO MEDIA — Strategy. Creativity. Growth."
      width={size}
      height={size}
      className={cn("rounded-full", className)}
    />
  );
}
