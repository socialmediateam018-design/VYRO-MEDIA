"use server";

import { updateTag } from "next/cache";
import { createServerClient } from "@/lib/supabase";
import { SITE_TAG } from "@/lib/data";

/** Called by the admin dashboard after every save so the public site updates immediately. */
export async function revalidateSite(accessToken: string): Promise<{ ok: boolean }> {
  if (!accessToken || typeof accessToken !== "string") return { ok: false };
  const sb = createServerClient(accessToken);
  const { data, error } = await sb.rpc("is_admin");
  if (error || data !== true) return { ok: false };
  updateTag(SITE_TAG);
  return { ok: true };
}
