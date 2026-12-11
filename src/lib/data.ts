import { cacheLife, cacheTag } from "next/cache";
import { createServerClient } from "./supabase";
import type { SiteData } from "./types";

export const SITE_TAG = "site";

/** All public website data in one cached call. Admin saves expire the "site" tag. */
export async function getSiteData(): Promise<SiteData> {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife("days");

  const sb = createServerClient();
  const [content, services, packages, why, team, gallery, portfolio] =
    await Promise.all([
      sb.from("site_content").select("key,value"),
      sb.from("services").select("*").eq("is_active", true).order("sort_order"),
      sb.from("packages").select("*").eq("is_active", true).order("sort_order"),
      sb.from("why_points").select("*").order("sort_order"),
      sb
        .from("team_members")
        .select("*")
        .eq("is_active", true)
        .order("sort_order"),
      sb
        .from("gallery_items")
        .select("*")
        .eq("is_active", true)
        .order("sort_order")
        .order("created_at", { ascending: false }),
      sb
        .from("portfolio_items")
        .select("*")
        .eq("is_active", true)
        .order("sort_order")
        .order("created_at", { ascending: false }),
    ]);

  // Never cache an empty site: if any query fails, throw so the previous good version keeps being served.
  const failed = [
    content,
    services,
    packages,
    why,
    team,
    gallery,
    portfolio,
  ].find((r) => r.error);
  if (failed?.error)
    throw new Error(`Failed to load site data: ${failed.error.message}`);

  return {
    content: Object.fromEntries(
      (content.data ?? []).map((r: { key: string; value: string }) => [
        r.key,
        r.value,
      ]),
    ),
    services: services.data ?? [],
    packages: packages.data ?? [],
    why: why.data ?? [],
    team: team.data ?? [],
    gallery: gallery.data ?? [],
    portfolio: portfolio.data ?? [],
  };
}

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
