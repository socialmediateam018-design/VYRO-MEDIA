"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, Loader2, Upload, XCircle } from "lucide-react";
import { getBrowserClient, MEDIA_BUCKET } from "@/lib/supabase";
import { revalidateSite } from "@/app/admin/actions";
import { cn, slugify } from "@/lib/utils";

/* ───────── Toasts ───────── */
type Toast = { id: number; kind: "ok" | "err"; text: string };
const ToastCtx = createContext<(kind: Toast["kind"], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cn("flex items-center gap-2 rounded-xl border px-4 py-3 text-sm shadow-xl backdrop-blur", t.kind === "ok" ? "border-accent/40 bg-[#1a1229]/95 text-white" : "border-red-500/40 bg-red-950/90 text-red-100")}>
            {t.kind === "ok" ? <CheckCircle2 className="h-4 w-4 text-accent-soft" /> : <XCircle className="h-4 w-4 text-red-300" />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/** Expire the public site cache so changes go live immediately. */
export async function publish() {
  const { data } = await getBrowserClient().auth.getSession();
  const token = data.session?.access_token;
  if (token) await revalidateSite(token);
}

/* ───────── Form controls ───────── */
export const inputCls =
  "w-full rounded-lg border border-line bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-white/30 outline-none focus:border-accent-soft";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-white/40">{hint}</span> : null}
    </label>
  );
}

export function Btn({
  children,
  variant = "primary",
  loading,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger"; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50",
        variant === "primary" && "bg-accent text-white hover:bg-[#8b5cf6]",
        variant === "ghost" && "border border-line text-white hover:border-accent-soft hover:bg-white/5",
        variant === "danger" && "border border-red-500/40 text-red-300 hover:bg-red-500/10",
        className,
      )}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

export async function uploadMedia(file: File, folder: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const base = slugify(file.name.replace(/\.[^.]+$/, "")).slice(0, 40) || "file";
  const path = `${folder}/${Date.now()}-${base}.${ext}`;
  const sb = getBrowserClient();
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, file, { cacheControl: "31536000", upsert: false, contentType: file.type });
  if (error) throw error;
  return sb.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function MediaInput({
  value,
  onChange,
  folder,
  accept = "image/*",
}: {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  accept?: string;
}) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(value);
  return (
    <div className="space-y-2">
      {value ? (
        <div className="overflow-hidden rounded-lg border border-line bg-black/40">
          {isVideo ? (
            <video src={value} className="max-h-48 w-full object-contain" controls preload="metadata" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="max-h-48 w-full object-contain" />
          )}
        </div>
      ) : null}
      <div className="flex gap-2">
        <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Upload a file or paste a URL" />
        <label className={cn("inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-white hover:border-accent-soft", busy && "pointer-events-none opacity-50")}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Upload
          <input
            type="file"
            accept={accept}
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              if (f.size > 100 * 1024 * 1024) return toast("err", "File is larger than 100 MB");
              setBusy(true);
              try {
                onChange(await uploadMedia(f, folder));
                toast("ok", "Uploaded");
              } catch (err) {
                toast("err", err instanceof Error ? err.message : "Upload failed");
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
      </div>
    </div>
  );
}

/** Edit a string[] as one item per line. */
export function ListInput({ value, onChange, rows = 4 }: { value: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <textarea
      className={inputCls}
      rows={rows}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
      }}
      placeholder="One item per line"
    />
  );
}

export function PageHeader({ title, desc, action }: { title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">{title}</h1>
        {desc ? <p className="mt-1 text-sm text-muted">{desc}</p> : null}
      </div>
      {action}
    </div>
  );
}
