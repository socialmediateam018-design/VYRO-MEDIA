"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon, Play, X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Gallery({ items }: { items: GalleryItem[] }) {
  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))], [items]);
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = cat === "All" ? items : items.filter((i) => i.category === cat);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)),
    [shown.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  if (!items.length) {
    return (
      <div className="reveal glass shimmer relative mt-14 flex flex-col items-center gap-3 rounded-[24px] px-6 py-16 text-center">
        <ImageIcon className="h-8 w-8 text-accent-soft" aria-hidden="true" />
        <p className="font-display text-2xl font-bold text-white">Fresh content dropping soon.</p>
        <p className="max-w-md text-muted">Photos, reels and behind-the-scenes moments from our work will appear here.</p>
      </div>
    );
  }

  const current = open !== null ? shown[open] : null;

  return (
    <>
      {categories.length > 2 ? (
        <div className="reveal mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter gallery">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                cat === c ? "border-accent bg-accent text-white" : "border-line text-muted hover:border-accent-soft hover:text-white",
              )}
            >
              {c}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-10 columns-2 gap-4 md:columns-3 lg:columns-4">
        {shown.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpen(i)}
            className="group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-[18px] border border-line bg-raised text-left"
            aria-label={`Open ${item.title || item.category}`}
          >
            {item.media_type === "video" ? (
              item.thumbnail_url ? (
                <Image src={item.thumbnail_url} alt={item.title || "Video"} width={600} height={800} sizes="(min-width:1024px) 300px, 50vw" className="h-auto w-full transition-transform duration-700 ease-vyro group-hover:scale-[1.04]" />
              ) : (
                <video src={`${item.url}#t=0.5`} muted playsInline preload="metadata" className="w-full" aria-hidden="true" />
              )
            ) : (
              <Image src={item.url} alt={item.title || item.category} width={600} height={800} sizes="(min-width:1024px) 300px, 50vw" className="h-auto w-full transition-transform duration-700 ease-vyro group-hover:scale-[1.04]" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            {item.media_type === "video" ? (
              <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-accent/90 text-white shadow-[0_0_30px_var(--accent-glow)]">
                <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
              </span>
            ) : null}
            <span className="absolute inset-x-4 bottom-4 translate-y-2 opacity-0 transition-all duration-500 ease-vyro group-hover:translate-y-0 group-hover:opacity-100">
              <span className="eyebrow block !text-accent-soft">{item.category}</span>
              {item.title ? <span className="font-display mt-1 block text-lg font-bold text-white">{item.title}</span> : null}
            </span>
          </button>
        ))}
      </div>

      {current ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-label={current.title || "Media"} onClick={close}>
          <button type="button" onClick={close} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-line text-white hover:bg-white/10" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
          {shown.length > 1 ? (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 grid h-11 w-11 place-items-center rounded-full border border-line text-white hover:bg-white/10" aria-label="Previous">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 grid h-11 w-11 place-items-center rounded-full border border-line text-white hover:bg-white/10" aria-label="Next">
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          ) : null}
          <figure className="max-h-[85vh] max-w-5xl" onClick={(e) => e.stopPropagation()}>
            {current.media_type === "video" ? (
              <video src={current.url} controls autoPlay playsInline className="max-h-[78vh] rounded-2xl" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.url} alt={current.title || current.category} className="max-h-[78vh] w-auto rounded-2xl object-contain" />
            )}
            {current.title ? <figcaption className="mt-3 text-center text-muted">{current.title}</figcaption> : null}
          </figure>
        </div>
      ) : null}
    </>
  );
}
