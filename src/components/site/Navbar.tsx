"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo, NAV_LINKS } from "./brand";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "transition-all duration-500 ease-vyro",
          scrolled ? "border-b border-line bg-[rgba(10,10,10,0.72)] py-3 backdrop-blur-xl" : "py-5",
        )}
      >
        <nav className="mx-auto flex max-w-[1240px] items-center justify-between px-6 md:px-8" aria-label="Main">
          <Logo />
          <ul className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[14px] font-medium text-muted transition-colors hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <a href="#contact" className="btn btn-primary btn-sm hidden sm:inline-flex">
              Let&apos;s Work Together <ArrowRight className="btn-arrow h-4 w-4" />
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-white lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[70] flex flex-col bg-bg px-6 py-5" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between">
            <Logo />
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-white"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-12 flex flex-col gap-2">
            {NAV_LINKS.map((l, i) => (
              <li key={l.href} className="word-mask">
                <span style={{ ["--d" as string]: `${i * 60}ms` }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="font-display text-5xl font-bold text-white hover:text-accent-soft">
                    {l.label}
                  </a>
                </span>
              </li>
            ))}
          </ul>
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary mt-auto">
            Let&apos;s Work Together <ArrowRight className="btn-arrow h-4 w-4" />
          </a>
        </div>
      ) : null}
    </header>
  );
}
