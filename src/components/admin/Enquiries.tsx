"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Mail, Phone, Search, Trash2 } from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import type { Enquiry } from "@/lib/types";
import { cn, whatsappLink } from "@/lib/utils";
import { WhatsAppIcon } from "../icons";
import { Btn, inputCls, PageHeader, useToast } from "./shared";

const STATUSES: Enquiry["status"][] = ["new", "contacted", "closed"];
const STATUS_STYLE: Record<Enquiry["status"], string> = {
  new: "bg-accent/20 text-accent-soft border-accent/40",
  contacted: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  closed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
};

function csvCell(v: string) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}

export default function Enquiries() {
  const sb = getBrowserClient();
  const toast = useToast();
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | Enquiry["status"]>("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("enquiries").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) toast("err", error.message);
    setRows((data as Enquiry[]) ?? []);
    setLoading(false);
  }, [sb, toast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return rows.filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (!s || [r.name, r.email, r.business_name, r.phone, r.service, r.message].some((x) => x?.toLowerCase().includes(s))),
    );
  }, [rows, q, status]);

  async function update(id: string, patch: Partial<Enquiry>) {
    const { error } = await sb.from("enquiries").update(patch).eq("id", id);
    if (error) return toast("err", error.message);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function remove(r: Enquiry) {
    if (!window.confirm(`Delete the enquiry from ${r.name}? This cannot be undone.`)) return;
    const { error } = await sb.from("enquiries").delete().eq("id", r.id);
    if (error) return toast("err", error.message);
    setRows((rs) => rs.filter((x) => x.id !== r.id));
    toast("ok", "Enquiry deleted");
  }

  function exportCsv() {
    const header = ["Date", "Name", "Email", "Business", "Phone", "Service", "Message", "Status", "Notes"];
    const lines = filtered.map((r) =>
      [new Date(r.created_at).toLocaleString("en-IN"), r.name, r.email, r.business_name, r.phone, r.service, r.message, r.status, r.notes].map(csvCell).join(","),
    );
    const blob = new Blob(["﻿" + [header.join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `vyro-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div>
      <PageHeader
        title="Enquiries"
        desc="Every contact-form submission from the website."
        action={
          <Btn variant="ghost" onClick={exportCsv} disabled={!filtered.length}>
            <Download className="h-4 w-4" /> Export CSV
          </Btn>
        }
      />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input className={cn(inputCls, "pl-9")} placeholder="Search name, email, phone, service…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex gap-1 rounded-full border border-line p-1">
          {(["all", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatus(s)}
              className={cn("rounded-full px-3.5 py-1.5 text-sm capitalize", status === s ? "bg-accent text-white" : "text-muted hover:text-white")}
            >
              {s} {s !== "all" ? `(${rows.filter((r) => r.status === s).length})` : `(${rows.length})`}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-muted">Loading…</p>
      ) : !filtered.length ? (
        <div className="rounded-2xl border border-dashed border-line p-10 text-center text-muted">No enquiries {rows.length ? "match your filters" : "yet"}.</div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((r) => {
            const open = openId === r.id;
            const wa = whatsappLink(r.phone.startsWith("+") || r.phone.replace(/\D/g, "").length > 10 ? r.phone : `91${r.phone}`, `Hi ${r.name}, this is VYRO MEDIA following up on your enquiry about ${r.service}.`);
            return (
              <li key={r.id} className="rounded-2xl border border-line bg-white/[0.02]">
                <button type="button" onClick={() => setOpenId(open ? null : r.id)} className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left">
                  <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize", STATUS_STYLE[r.status])}>{r.status}</span>
                  <span className="font-semibold text-white">{r.name}</span>
                  {r.business_name ? <span className="text-sm text-muted">· {r.business_name}</span> : null}
                  <span className="text-sm text-accent-soft">{r.service}</span>
                  <span className="ml-auto text-xs text-muted">{new Date(r.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
                </button>
                {open ? (
                  <div className="space-y-4 border-t border-line px-5 py-5">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-body">{r.message}</p>
                    <div className="flex flex-wrap gap-2 text-sm">
                      <a href={`mailto:${r.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-white hover:border-accent-soft"><Mail className="h-3.5 w-3.5" /> {r.email}</a>
                      <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-white hover:border-accent-soft"><Phone className="h-3.5 w-3.5" /> {r.phone}</a>
                      {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-white hover:border-accent-soft"><WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp</a> : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs uppercase tracking-wider text-muted">Status</span>
                      {STATUSES.map((s) => (
                        <button key={s} type="button" onClick={() => update(r.id, { status: s })} className={cn("rounded-full border px-3 py-1 text-xs capitalize", r.status === s ? STATUS_STYLE[s] : "border-line text-muted hover:text-white")}>
                          {s}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className={inputCls}
                      rows={2}
                      placeholder="Internal notes (only visible here)"
                      defaultValue={r.notes}
                      onBlur={(e) => e.target.value !== r.notes && update(r.id, { notes: e.target.value })}
                    />
                    <Btn variant="danger" onClick={() => remove(r)}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </Btn>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
