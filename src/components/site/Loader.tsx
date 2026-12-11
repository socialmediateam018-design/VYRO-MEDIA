"use client";

import { useEffect, useState } from "react";

/** Brand loader — first visit per session only, skipped for reduced motion. */
export default function Loader() {
  const [phase, setPhase] = useState<"hidden" | "show" | "exit">("hidden");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("vyro-loaded") === "1";
      sessionStorage.setItem("vyro-loaded", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase("show");
    const t1 = setTimeout(() => setPhase("exit"), 1250);
    const t2 = setTimeout(() => setPhase("hidden"), 1950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (phase === "hidden") return null;
  const letters = "VYRO".split("");
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg ${phase === "exit" ? "loader-exit" : ""}`}
    >
      <div className="font-display text-6xl font-bold text-white sm:text-8xl">
        {letters.map((l, i) => (
          <span key={i} className="loader-letter" style={{ animationDelay: `${i * 90}ms` }}>
            {l}
          </span>
        ))}
      </div>
      <div className="mt-6 h-px w-40 overflow-hidden bg-line">
        <div className="loader-bar h-full bg-accent shadow-[0_0_12px_var(--accent-glow)]" />
      </div>
      <p className="eyebrow mt-4">Strategy. Creativity. Growth.</p>
    </div>
  );
}
