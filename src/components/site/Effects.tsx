"use client";

import { useEffect } from "react";

/**
 * One global client component for all scroll/pointer effects:
 * - adds `.is-visible` to `.reveal` elements when they enter the viewport
 * - updates --x/--y on `.spotlight` cards for the cursor-follow glow
 * - gentle magnetic pull on `[data-magnetic]` buttons
 */
export default function Effects() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    const observeAll = () =>
      document.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => io.observe(el));
    observeAll();
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    const onMove = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      const card = target?.closest<HTMLElement>(".spotlight");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--x", `${ev.clientX - r.left}px`);
        card.style.setProperty("--y", `${ev.clientY - r.top}px`);
      }
      if (reduce) return;
      const mag = target?.closest<HTMLElement>("[data-magnetic]");
      if (mag) {
        const r = mag.getBoundingClientRect();
        const dx = ((ev.clientX - (r.left + r.width / 2)) / r.width) * 12;
        const dy = ((ev.clientY - (r.top + r.height / 2)) / r.height) * 12;
        mag.style.transform = `translate(${Math.max(-6, Math.min(6, dx))}px, ${Math.max(-6, Math.min(6, dy))}px)`;
      }
    };
    const onLeave = (ev: PointerEvent) => {
      const el = ev.target as HTMLElement | null;
      if (el?.matches?.("[data-magnetic]")) el.style.transform = "";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave, true);

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave, true);
    };
  }, []);

  return null;
}
