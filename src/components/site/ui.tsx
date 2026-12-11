import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1240px] px-6 md:px-8", className)}>{children}</div>;
}

export function Eyebrow({ index, children, className }: { index?: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow reveal", className)}>
      {index ? <span className="text-accent-soft">[ {index} ]</span> : null}
      {index ? " — " : null}
      {children}
    </p>
  );
}

/** Heading with an optional italic-serif accent phrase that gets the glowing line. */
export function SectionHeading({
  before,
  accent,
  after,
  as: Tag = "h2",
  className,
}: {
  before?: string;
  accent?: string;
  after?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  return (
    <Tag className={cn("font-display h-section reveal font-bold text-white", className)}>
      {before}
      {before && accent ? " " : null}
      {accent ? <span className="accent-word">{accent}</span> : null}
      {after ? ` ${after}` : null}
    </Tag>
  );
}

export function Section({
  id,
  children,
  className,
  "aria-label": ariaLabel,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <section id={id} aria-label={ariaLabel} className={cn("relative py-20 md:py-32", className)}>
      {children}
    </section>
  );
}
