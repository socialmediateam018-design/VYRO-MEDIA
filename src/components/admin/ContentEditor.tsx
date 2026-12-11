"use client";

import { useEffect, useMemo, useState } from "react";
import { getBrowserClient } from "@/lib/supabase";
import type { ContentRow } from "@/lib/types";
import { Btn, Field, inputCls, PageHeader, publish, useToast } from "./shared";

/** Edits key/value site content. `groups` limits which groups are shown. */
export default function ContentEditor({ title, desc, groups }: { title: string; desc?: string; groups: string[] }) {
  const sb = getBrowserClient();
  const toast = useToast();
  const [rows, setRows] = useState<ContentRow[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const groupKey = groups.join(",");

  useEffect(() => {
    sb.from("site_content")
      .select("*")
      .in("grp", groupKey.split(","))
      .order("sort_order")
      .then(({ data, error }) => {
        if (error) toast("err", error.message);
        const r = (data as ContentRow[]) ?? [];
        setRows(r);
        setDraft(Object.fromEntries(r.map((x) => [x.key, x.value])));
      });
  }, [sb, groupKey, toast]);

  const dirty = useMemo(() => rows.filter((r) => draft[r.key] !== r.value), [rows, draft]);

  async function save() {
    for (const r of dirty) {
      if (r.key === "whatsapp_number" && draft[r.key] && draft[r.key].replace(/\D/g, "").length < 8) {
        return toast("err", "WhatsApp number looks too short — include the country code, e.g. 919876543210");
      }
    }
    setSaving(true);
    const results = await Promise.all(
      dirty.map((r) => sb.from("site_content").update({ value: draft[r.key].trim(), updated_at: new Date().toISOString() }).eq("key", r.key)),
    );
    setSaving(false);
    const err = results.find((x) => x.error)?.error;
    if (err) return toast("err", err.message);
    setRows((rs) => rs.map((r) => ({ ...r, value: draft[r.key].trim() })));
    toast("ok", "Saved — live on the website");
    publish();
  }

  const byGroup = groups.map((g) => ({ g, items: rows.filter((r) => r.grp === g) }));

  return (
    <div>
      <PageHeader
        title={title}
        desc={desc}
        action={
          <Btn onClick={save} loading={saving} disabled={!dirty.length}>
            Save {dirty.length ? `(${dirty.length})` : ""}
          </Btn>
        }
      />
      <div className="space-y-10">
        {byGroup.map(({ g, items }) =>
          items.length ? (
            <section key={g} className="rounded-2xl border border-line bg-white/[0.02] p-6">
              <h2 className="mb-5 text-sm font-semibold uppercase tracking-[0.15em] text-accent-soft">{g}</h2>
              <div className="grid gap-5 md:grid-cols-2">
                {items.map((r) => (
                  <div key={r.key} className={r.multiline ? "md:col-span-2" : ""}>
                    <Field label={r.label}>
                      {r.multiline ? (
                        <textarea rows={3} className={inputCls} value={draft[r.key] ?? ""} onChange={(e) => setDraft((d) => ({ ...d, [r.key]: e.target.value }))} />
                      ) : (
                        <input className={inputCls} value={draft[r.key] ?? ""} onChange={(e) => setDraft((d) => ({ ...d, [r.key]: e.target.value }))} />
                      )}
                    </Field>
                  </div>
                ))}
              </div>
            </section>
          ) : null,
        )}
      </div>
    </div>
  );
}
