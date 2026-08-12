import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Server-side access to saved analyses.
 *
 * The `analyses` table is locked down (no anon/authenticated grants, no
 * policies), so every read/write goes through these functions. The device id
 * is an unguessable UUID that acts as a capability token: rows are always
 * filtered by it, so one device can never read or delete another's records.
 */

const deviceId = z.string().uuid();

const analysisPayload = z.object({
  deviceId,
  resume_filename: z.string().min(1).max(300),
  job_title: z.string().max(300).nullable(),
  overall_score: z.number().int().min(0).max(100),
  skills_score: z.number().int().min(0).max(100),
  keyword_score: z.number().int().min(0).max(100),
  relevance_score: z.number().int().min(0).max(100),
  completeness_score: z.number().int().min(0).max(100),
  matched_skills: z.array(z.unknown()).max(500),
  missing_skills: z.array(z.unknown()).max(500),
  keywords: z.array(z.unknown()).max(500),
  sections: z.array(z.unknown()).max(100),
  suggestions: z.array(z.unknown()).max(100),
  word_count: z.number().int().min(0),
  page_count: z.number().int().min(0),
});

export const listAnalysesFn = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ deviceId }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("analyses")
      .select("*")
      .eq("device_id", data.deviceId)
      .order("created_at", { ascending: false });

    if (error) throw new Error("Could not load your analyses.");
    return (rows ?? []).map(({ device_id: _device_id, ...rest }) => rest);
  });

export const getAnalysisFn = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ deviceId, id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("analyses")
      .select("*")
      .eq("id", data.id)
      .eq("device_id", data.deviceId)
      .maybeSingle();

    if (error) throw new Error("Could not load that analysis.");
    if (!row) return null;
    const { device_id: _device_id, ...rest } = row;
    return rest;
  });

export const saveAnalysisFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => analysisPayload.parse(data))
  .handler(async ({ data }) => {
    const { deviceId: device_id, ...row } = data;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: inserted, error } = await supabaseAdmin
      .from("analyses")
      // jsonb columns accept plain arrays; the generated types widen them to Json.
      .insert({ ...row, device_id } as never)
      .select("id")
      .single();

    if (error) throw new Error("Could not save your analysis.");
    return { id: inserted.id as string };
  });

export const deleteAnalysisFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ deviceId, id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("analyses")
      .delete()
      .eq("id", data.id)
      .eq("device_id", data.deviceId);

    if (error) throw new Error("Could not delete that analysis.");
    return { ok: true };
  });
