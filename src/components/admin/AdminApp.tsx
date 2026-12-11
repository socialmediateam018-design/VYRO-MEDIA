"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  Briefcase,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageCircle,
  Package as PackageIcon,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { ICON_NAMES } from "../icons";
import CollectionEditor from "./CollectionEditor";
import ContentEditor from "./ContentEditor";
import Enquiries from "./Enquiries";
import { Btn, Field, inputCls, PageHeader, ToastProvider, useToast } from "./shared";

type Tab =
  | "overview"
  | "enquiries"
  | "content"
  | "contact"
  | "services"
  | "packages"
  | "consultation"
  | "why"
  | "team"
  | "gallery"
  | "portfolio"
  | "seo"
  | "admins";

const NAV: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", icon: Inbox },
  { id: "content", label: "Website text", icon: FileText },
  { id: "contact", label: "Contact & social", icon: MessageCircle },
  { id: "services", label: "Services", icon: Sparkles },
  { id: "packages", label: "Monthly packages", icon: PackageIcon },
  { id: "consultation", label: "Consultation", icon: Briefcase },
  { id: "why", label: "Why choose us", icon: Star },
  { id: "team", label: "Team", icon: Users },
  { id: "gallery", label: "Media gallery", icon: ImageIcon },
  { id: "portfolio", label: "Portfolio", icon: Briefcase },
  { id: "seo", label: "SEO", icon: Search },
  { id: "admins", label: "Admin access", icon: ShieldCheck },
];

export default function AdminApp() {
  return (
    <ToastProvider>
      <AuthGate />
    </ToastProvider>
  );
}

function AuthGate() {
  const sb = getBrowserClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, [sb]);

  useEffect(() => {
    if (!session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsAdmin(null);
      return;
    }
    (async () => {
      await sb.rpc("claim_admin");
      const { data } = await sb.rpc("is_admin");
      setIsAdmin(data === true);
    })();
  }, [session, sb]);

  if (!ready || (session && isAdmin === null)) {
    return (
      <div className="grid min-h-screen place-items-center text-muted">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  if (!session) return <Login />;
  if (!isAdmin) {
    return (
      <Centered>
        <ShieldCheck className="mx-auto h-10 w-10 text-accent-soft" />
        <h1 className="font-display mt-4 text-2xl font-bold text-white">Not authorised</h1>
        <p className="mt-2 text-sm text-muted">
          {session.user.email} is signed in but is not an admin. Ask an existing admin to add this email under “Admin access”.
        </p>
        <Btn variant="ghost" className="mt-6" onClick={() => sb.auth.signOut()}>
          Sign out
        </Btn>
      </Centered>
    );
  }
  return <Dashboard email={session.user.email ?? ""} />;
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="glow-blob left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 opacity-60" />
      <div className="glass relative w-full max-w-md rounded-3xl p-8 text-center">{children}</div>
    </div>
  );
}

function Login() {
  const sb = getBrowserClient();
  const toast = useToast();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast("err", "Enter a valid email");
    if (mode !== "reset" && password.length < 8) return toast("err", "Password must be at least 8 characters");
    setBusy(true);
    const redirect = `${window.location.origin}/admin`;
    if (mode === "signin") {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) toast("err", error.message);
    } else if (mode === "signup") {
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirect } });
      if (error) toast("err", error.message);
      else if (!data.session) setMsg("Check your inbox to confirm your email, then sign in here.");
    } else {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: redirect });
      if (error) toast("err", error.message);
      else setMsg("If that email exists, a reset link is on its way.");
    }
    setBusy(false);
  }

  return (
    <Centered>
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-accent shadow-[0_0_30px_var(--accent-glow)]">
        <svg viewBox="0 0 24 24" className="h-6 w-6 text-white" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M4 5l8 14 8-14" /></svg>
      </div>
      <h1 className="font-display mt-5 text-3xl font-bold text-white">VYRO Admin</h1>
      <p className="mt-1 text-sm text-muted">
        {mode === "signin" ? "Sign in to manage your website" : mode === "signup" ? "Create your admin account" : "Reset your password"}
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4 text-left">
        <Field label="Email">
          <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        {mode !== "reset" ? (
          <Field label="Password" hint={mode === "signup" ? "At least 8 characters" : undefined}>
            <input type="password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
          </Field>
        ) : null}
        <Btn type="submit" loading={busy} className="w-full py-3">
          {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
        </Btn>
        {msg ? <p className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-sm text-accent-soft">{msg}</p> : null}
      </form>
      <div className="mt-6 flex justify-center gap-4 text-sm text-muted">
        {mode !== "signin" ? <button type="button" onClick={() => setMode("signin")} className="hover:text-white">Sign in</button> : null}
        {mode !== "signup" ? <button type="button" onClick={() => setMode("signup")} className="hover:text-white">Create account</button> : null}
        {mode !== "reset" ? <button type="button" onClick={() => setMode("reset")} className="hover:text-white">Forgot password?</button> : null}
      </div>
    </Centered>
  );
}

function Dashboard({ email }: { email: string }) {
  const sb = getBrowserClient();
  const [tab, setTab] = useState<Tab>("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);

  const refreshCount = useCallback(async () => {
    const { count } = await sb.from("enquiries").select("id", { count: "exact", head: true }).eq("status", "new");
    setNewCount(count ?? 0);
  }, [sb]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshCount();
  }, [refreshCount, tab]);

  const go = (t: Tab) => {
    setTab(t);
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="flex min-h-screen">
      <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-[#0c0c0e] transition-transform lg:translate-x-0", navOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center justify-between px-5 py-5">
          <span className="font-display text-lg font-bold text-white">
            VYRO <span className="text-accent-soft">Admin</span>
          </span>
          <button type="button" className="text-muted lg:hidden" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3" aria-label="Admin">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => go(n.id)}
              className={cn(
                "mb-0.5 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                tab === n.id ? "bg-accent/15 text-white" : "text-muted hover:bg-white/5 hover:text-white",
              )}
            >
              <n.icon className={cn("h-4 w-4", tab === n.id && "text-accent-soft")} />
              {n.label}
              {n.id === "enquiries" && newCount ? <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold text-white">{newCount}</span> : null}
            </button>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          <a href="/" target="_blank" className="mb-3 flex items-center gap-2 text-sm text-muted hover:text-white">
            <ExternalLink className="h-4 w-4" /> View website
          </a>
          <p className="truncate text-xs text-muted">{email}</p>
          <button type="button" onClick={() => sb.auth.signOut()} className="mt-2 flex items-center gap-2 text-sm text-white hover:text-accent-soft">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 lg:pl-64">
        <div className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-bg/80 px-4 py-3 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setNavOpen(true)} className="text-white" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-bold text-white">VYRO Admin</span>
        </div>
        <main className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
          {tab === "overview" && <Overview go={go} />}
          {tab === "enquiries" && <Enquiries />}
          {tab === "content" && <ContentEditor title="Website text" desc="Hero, about, mission/vision/approach and portfolio text." groups={["Hero", "About", "Portfolio"]} />}
          {tab === "contact" && (
            <ContentEditor
              title="Contact & social"
              desc="WhatsApp number, email, phone and social links. Leave a field empty to hide it on the website."
              groups={["Contact", "Social"]}
            />
          )}
          {tab === "seo" && <ContentEditor title="SEO" desc="Search engine title and description." groups={["SEO"]} />}
          {tab === "services" && (
            <CollectionEditor
              table="services"
              title="Services"
              desc="Cards in the Services section."
              titleKey="title"
              subtitle={(r) => String(r.description ?? "")}
              defaults={{ title: "", icon: "Sparkles", description: "", benefits: [], is_active: true }}
              fields={[
                { key: "title", label: "Title", type: "text", required: true },
                { key: "icon", label: "Icon", type: "select", options: ICON_NAMES },
                { key: "description", label: "Description", type: "textarea" },
                { key: "benefits", label: "Key benefits", type: "list", hint: "One per line" },
                { key: "is_active", label: "Show on website", type: "bool" },
              ]}
            />
          )}
          {tab === "packages" && (
            <CollectionEditor
              table="packages"
              title="Monthly packages"
              desc="Prices are monthly subscriptions."
              filter={{ column: "kind", value: "package" }}
              titleKey="name"
              subtitle={(r) => `₹${Number(r.price).toLocaleString("en-IN")} / ${r.period}${r.is_featured ? " · Featured" : ""}`}
              defaults={{ name: "", price: 0, period: "month", tagline: "", description: "", features: [], included: [], is_featured: false, is_active: true, cta_label: "Get Started", price_prefix: "" }}
              fields={[
                { key: "name", label: "Package name", type: "text", required: true },
                { key: "price", label: "Price (₹)", type: "number" },
                { key: "period", label: "Billing period", type: "text", hint: "e.g. month" },
                { key: "tagline", label: "Tagline", type: "text" },
                { key: "description", label: "Service details", type: "textarea" },
                { key: "features", label: "Features", type: "list", hint: "One per line" },
                { key: "included", label: "What's included", type: "list", hint: "One per line" },
                { key: "cta_label", label: "Button text", type: "text" },
                { key: "is_featured", label: "Highlight as most popular", type: "bool" },
                { key: "is_active", label: "Show on website", type: "bool" },
              ]}
            />
          )}
          {tab === "consultation" && (
            <CollectionEditor
              table="packages"
              title="Brand Analysis & Strategy Consultation"
              desc="The consultation offer shown under the packages."
              filter={{ column: "kind", value: "consultation" }}
              titleKey="name"
              subtitle={(r) => `${r.price_prefix ? `${r.price_prefix} ` : ""}₹${Number(r.price).toLocaleString("en-IN")} / ${r.period}`}
              defaults={{ name: "", price: 0, period: "month", price_prefix: "Starting at", tagline: "", description: "", features: [], included: [], is_featured: false, is_active: true, cta_label: "Book a Consultation" }}
              fields={[
                { key: "name", label: "Name", type: "text", required: true },
                { key: "price_prefix", label: "Price prefix", type: "text", hint: "e.g. Starting at" },
                { key: "price", label: "Price (₹)", type: "number" },
                { key: "period", label: "Billing period", type: "text" },
                { key: "tagline", label: "Tagline", type: "text" },
                { key: "description", label: "Description", type: "textarea" },
                { key: "features", label: "What's included", type: "list", hint: "One per line" },
                { key: "cta_label", label: "Button text", type: "text" },
                { key: "is_active", label: "Show on website", type: "bool" },
              ]}
            />
          )}
          {tab === "why" && (
            <CollectionEditor
              table="why_points"
              title="Why choose us"
              titleKey="title"
              subtitle={(r) => String(r.description ?? "")}
              defaults={{ title: "", description: "" }}
              fields={[
                { key: "title", label: "Title", type: "text", required: true },
                { key: "description", label: "Description", type: "textarea" },
              ]}
            />
          )}
          {tab === "team" && (
            <CollectionEditor
              table="team_members"
              title="Team"
              desc="Upload original photos only. Photos are cropped to 4:5 — use “Photo focus” to keep faces in frame."
              titleKey="name"
              thumbKey="photo_url"
              subtitle={(r) => String(r.designation ?? "")}
              defaults={{ name: "", designation: "", expertise: [], photo_url: "", photo_position: "center top", is_active: true }}
              fields={[
                { key: "name", label: "Name", type: "text", required: true },
                { key: "designation", label: "Designation", type: "text" },
                { key: "photo_url", label: "Photo", type: "media", folder: "team" },
                { key: "photo_position", label: "Photo focus", type: "select", options: ["center top", "center", "center 20%", "center 35%", "center bottom"] },
                { key: "expertise", label: "Expertise", type: "list", hint: "One per line" },
                { key: "is_active", label: "Show on website", type: "bool" },
              ]}
            />
          )}
          {tab === "gallery" && (
            <CollectionEditor
              table="gallery_items"
              title="Media gallery"
              desc="Photos, videos, reels and behind-the-scenes content (max 100 MB per file)."
              titleKey="title"
              thumbKey="url"
              subtitle={(r) => `${r.category} · ${r.media_type}`}
              defaults={{ title: "", category: "Photos", media_type: "image", url: "", thumbnail_url: "", is_active: true }}
              fields={[
                { key: "title", label: "Title", type: "text" },
                { key: "category", label: "Category", type: "select", options: ["Photos", "Videos", "Reels", "Behind the Scenes", "Team", "Campaigns"] },
                { key: "media_type", label: "Media type", type: "select", options: ["image", "video"] },
                { key: "url", label: "File", type: "media", folder: "gallery", accept: "image/*,video/*" },
                { key: "thumbnail_url", label: "Video cover image (optional)", type: "media", folder: "gallery/thumbs" },
                { key: "is_active", label: "Show on website", type: "bool" },
              ]}
            />
          )}
          {tab === "portfolio" && (
            <CollectionEditor
              table="portfolio_items"
              title="Portfolio"
              desc="While this list is empty the website shows “Our work is coming soon”."
              titleKey="title"
              thumbKey="media_url"
              subtitle={(r) => [r.category, r.client].filter(Boolean).join(" · ")}
              defaults={{ title: "", client: "", category: "Campaign", description: "", media_type: "image", media_url: "", link_url: "", is_active: true }}
              fields={[
                { key: "title", label: "Project title", type: "text", required: true },
                { key: "client", label: "Client", type: "text" },
                { key: "category", label: "Category", type: "select", options: ["Campaign", "Case Study", "Reel", "Video", "Branding", "Website", "Client Project"] },
                { key: "description", label: "Description / results", type: "textarea" },
                { key: "media_type", label: "Media type", type: "select", options: ["image", "video"] },
                { key: "media_url", label: "Image or video", type: "media", folder: "portfolio", accept: "image/*,video/*" },
                { key: "link_url", label: "Link (optional)", type: "text" },
                { key: "is_active", label: "Show on website", type: "bool" },
              ]}
            />
          )}
          {tab === "admins" && <Admins />}
        </main>
      </div>
    </div>
  );
}

function Overview({ go }: { go: (t: Tab) => void }) {
  const sb = getBrowserClient();
  const [stats, setStats] = useState<Record<string, number>>({});

  useEffect(() => {
    const count = (table: string, f?: [string, string]) => {
      let q = sb.from(table).select("id", { count: "exact", head: true });
      if (f) q = q.eq(f[0], f[1]);
      return q.then(({ count }) => count ?? 0);
    };
    Promise.all([
      count("enquiries", ["status", "new"]),
      count("enquiries"),
      count("services"),
      count("gallery_items"),
      count("portfolio_items"),
    ]).then(([n, all, s, g, p]) => setStats({ n, all, s, g, p }));
  }, [sb]);

  const cards: Array<{ label: string; value?: number; tab: Tab }> = [
    { label: "New enquiries", value: stats.n, tab: "enquiries" },
    { label: "Total enquiries", value: stats.all, tab: "enquiries" },
    { label: "Services", value: stats.s, tab: "services" },
    { label: "Gallery items", value: stats.g, tab: "gallery" },
    { label: "Portfolio projects", value: stats.p, tab: "portfolio" },
  ];

  return (
    <div>
      <PageHeader title="Overview" desc="Everything on the website is editable from this dashboard. Changes go live immediately." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button key={c.label} type="button" onClick={() => go(c.tab)} className="glass spotlight relative rounded-2xl p-6 text-left">
            <p className="text-xs uppercase tracking-wider text-muted">{c.label}</p>
            <p className="font-display mt-3 text-4xl font-bold text-white">{c.value ?? "–"}</p>
          </button>
        ))}
      </div>
      <div className="mt-10 rounded-2xl border border-line bg-white/[0.02] p-6">
        <h2 className="font-semibold text-white">Setup checklist</h2>
        <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-muted">
          <li>Add your WhatsApp number, email and Instagram link under <button type="button" className="text-accent-soft underline" onClick={() => go("contact")}>Contact &amp; social</button>.</li>
          <li>Upload the original team photos under <button type="button" className="text-accent-soft underline" onClick={() => go("team")}>Team</button>.</li>
          <li>Review package features and prices under <button type="button" className="text-accent-soft underline" onClick={() => go("packages")}>Monthly packages</button>.</li>
        </ul>
      </div>
    </div>
  );
}

function Admins() {
  const sb = getBrowserClient();
  const toast = useToast();
  const [list, setList] = useState<string[]>([]);
  const [email, setEmail] = useState("");

  const load = useCallback(async () => {
    const { data } = await sb.from("admin_allowlist").select("email").order("email");
    setList((data ?? []).map((d: { email: string }) => d.email));
  }, [sb]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function add() {
    const e = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(e)) return toast("err", "Enter a valid email");
    const { error } = await sb.from("admin_allowlist").insert({ email: e });
    if (error) return toast("err", error.message);
    setEmail("");
    toast("ok", `${e} can now create an admin account at /admin`);
    load();
  }

  async function remove(e: string) {
    if (!window.confirm(`Remove ${e} from the admin allowlist? They won't be able to claim admin access again.`)) return;
    const { error } = await sb.from("admin_allowlist").delete().eq("email", e);
    if (error) return toast("err", error.message);
    await sb.from("admins").delete().eq("email", e);
    load();
  }

  return (
    <div>
      <PageHeader title="Admin access" desc="Emails on this list can create an account at /admin and manage the website." />
      <div className="flex gap-2">
        <input className={inputCls} placeholder="teammate@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Btn onClick={add}>Add</Btn>
      </div>
      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
        {list.map((e) => (
          <li key={e} className="flex items-center justify-between px-4 py-3 text-sm text-white">
            {e}
            <button type="button" onClick={() => remove(e)} className="text-muted hover:text-red-400">Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
