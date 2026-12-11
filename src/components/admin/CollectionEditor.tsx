"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Btn, Field, inputCls, ListInput, MediaInput, PageHeader, publish, useToast } from "./shared";

export type FieldDef =
  | { key: string; label: string; type: "text" | "textarea" | "number"; hint?: string; required?: boolean }
  | { key: string; label: string; type: "list"; hint?: string }
  | { key: string; label: string; type: "bool"; hint?: string }
  | { key: string; label: string; type: "select"; options: string[]; hint?: string }
  | { key: string; label: string; type: "media"; folder: string; accept?: string; hint?: string };

type Row = Record<string, unknown> & { id: string; sort_order?: number; is_active?: boolean };

export default function CollectionEditor({
  table,
  title,
  desc,
  fields,
  titleKey,
  subtitle,
  defaults,
  filter,
  thumbKey,
}: {
  table: string;
  title: string;
  desc?: string;
  fields: FieldDef[];
  titleKey: string;
  subtitle?: (r: Row) => string;
  defaults: Record<string, unknown>;
  filter?: { column: string; value: string };
  thumbKey?: string;
}) {
  const sb = getBrowserClient();
  const toast = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Row | null>(null);
  const [saving, setSaving] = useState(false);
  const hasActive = "is_active" in defaults || fields.some((f) => f.key === "is_active");

  const fCol = filter?.column;
  const fVal = filter?.value;
  const load = useCallback(async () => {
    let q = sb.from(table).select("*").order("sort_order", { ascending: true });
    if (fCol && fVal) q = q.eq(fCol, fVal);
    const { data, error } = await q;
    if (error) toast("err", error.message);
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }, [sb, table, fCol, fVal, toast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function save() {
    if (!editing) return;
    for (const f of fields) {
      if ("required" in f && f.required && !String(editing[f.key] ?? "").trim()) {
        toast("err", `${f.label} is required`);
        return;
      }
    }
    setSaving(true);
    const payload: Record<string, unknown> = {};
    for (const f of fields) payload[f.key] = f.type === "number" ? Number(editing[f.key] ?? 0) : editing[f.key];
    if (filter) payload[filter.column] = filter.value;
    let error;
    if (editing.id) {
      ({ error } = await sb.from(table).update(payload).eq("id", editing.id));
    } else {
      payload.sort_order = (rows.at(-1)?.sort_order ?? 0) + 1;
      ({ error } = await sb.from(table).insert(payload));
    }
    setSaving(false);
    if (error) return toast("err", error.message);
    toast("ok", "Saved — live on the website");
    setEditing(null);
    await load();
    publish();
  }

  async function remove(r: Row) {
    if (!window.confirm(`Delete "${String(r[titleKey] ?? "this item")}"? This cannot be undone.`)) return;
    const { error } = await sb.from(table).delete().eq("id", r.id);
    if (error) return toast("err", error.message);
    toast("ok", "Deleted");
    await load();
    publish();
  }

  async function toggle(r: Row) {
    const { error } = await sb.from(table).update({ is_active: !r.is_active }).eq("id", r.id);
    if (error) return toast("err", error.message);
    await load();
    publish();
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[i];
    const b = rows[j];
    const next = [...rows];
    next[i] = b;
    next[j] = a;
    setRows(next);
    await Promise.all(next.map((r, idx) => sb.from(table).update({ sort_order: idx + 1 }).eq("id", r.id)));
    publish();
  }

  return (
    <div>
      <PageHeader
        title={title}
        desc={desc}
        action={
          <Btn onClick={() => setEditing({ id: "", ...defaults } as Row)}>
            <Plus className="h-4 w-4" /> Add new
          </Btn>
        }
      />

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">Nothing here yet. Click “Add new”.</div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {rows.map((r, i) => {
            const thumb = thumbKey ? (r[thumbKey] as string | null) : null;
            return (
              <li key={r.id} className={cn("flex items-center gap-4 bg-white/[0.02] px-4 py-3", hasActive && r.is_active === false && "opacity-50")}>
                <div className="flex flex-col">
                  <button type="button" onClick={() => move(i, -1)} className="text-muted hover:text-white disabled:opacity-20" disabled={i === 0} aria-label="Move up">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} className="text-muted hover:text-white disabled:opacity-20" disabled={i === rows.length - 1} aria-label="Move down">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
                {thumbKey ? (
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-black/40">
                    {thumb ? (
                      /\.(mp4|webm|mov|m4v)(\?|$)/i.test(thumb) ? (
                        <video src={thumb} className="h-full w-full object-cover" muted preload="metadata" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={thumb} alt="" className="h-full w-full object-cover" />
                      )
                    ) : null}
                  </div>
                ) : null}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{String(r[titleKey] || "Untitled")}</p>
                  {subtitle ? <p className="truncate text-sm text-muted">{subtitle(r)}</p> : null}
                </div>
                {hasActive ? (
                  <button type="button" onClick={() => toggle(r)} className="text-muted hover:text-white" aria-label={r.is_active ? "Hide from website" : "Show on website"} title={r.is_active ? "Visible — click to hide" : "Hidden — click to show"}>
                    {r.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                ) : null}
                <button type="button" onClick={() => setEditing({ ...r })} className="text-muted hover:text-white" aria-label="Edit">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => remove(r)} className="text-muted hover:text-red-400" aria-label="Delete">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {editing ? (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-line bg-[#0e0e10] p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">{editing.id ? "Edit" : "Add new"}</h2>
              <button type="button" onClick={() => setEditing(null)} className="text-muted hover:text-white" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-5">
              {fields.map((f) => {
                const v = editing[f.key];
                const set = (val: unknown) => setEditing((e) => (e ? { ...e, [f.key]: val } : e));
                return (
                  <Field key={f.key} label={f.label} hint={f.hint}>
                    {f.type === "text" ? (
                      <input className={inputCls} value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
                    ) : f.type === "number" ? (
                      <input type="number" min={0} className={inputCls} value={Number(v ?? 0)} onChange={(e) => set(e.target.value)} />
                    ) : f.type === "textarea" ? (
                      <textarea rows={4} className={inputCls} value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
                    ) : f.type === "list" ? (
                      <ListInput key={editing.id || "new"} value={(v as string[]) ?? []} onChange={set} rows={6} />
                    ) : f.type === "bool" ? (
                      <span className="flex items-center gap-2 text-sm text-white">
                        <input type="checkbox" className="h-4 w-4 accent-[#7c3aed]" checked={Boolean(v)} onChange={(e) => set(e.target.checked)} /> Yes
                      </span>
                    ) : f.type === "select" ? (
                      <select className={inputCls} value={String(v ?? "")} onChange={(e) => set(e.target.value)}>
                        {f.options.map((o) => (
                          <option key={o} value={o} className="bg-[#111]">{o}</option>
                        ))}
                      </select>
                    ) : f.type === "media" ? (
                      <MediaInput value={String(v ?? "")} onChange={set} folder={f.folder} accept={f.accept} />
                    ) : null}
                  </Field>
                );
              })}
            </div>
            <div className="sticky bottom-0 mt-8 flex gap-3 border-t border-line bg-[#0e0e10] py-4">
              <Btn onClick={save} loading={saving}>Save changes</Btn>
              <Btn variant="ghost" onClick={() => setEditing(null)}>Cancel</Btn>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
