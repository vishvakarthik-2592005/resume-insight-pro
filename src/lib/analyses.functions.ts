import { supabase } from "./supabase";

export async function fetchAnalyses(deviceId: string) {
  if (!deviceId) return [];
  const { data, error } = await supabase
    .from("analyses")
    .select("*")
    .eq("device_id", deviceId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Supabase fetch error:", error);
    return [];
  }
  return data ?? [];
}

export async function insertAnalysis(record: any) {
  const { data, error } = await supabase
    .from("analyses")
    .insert(record)
    .select("id")
    .single();

  if (error) {
    console.error("Supabase insert error:", error);
    throw error;
  }
  return data;
}

export async function deleteAnalysisById(id: string, deviceId: string) {
  if (!deviceId || !id) return;
  const { error } = await supabase
    .from("analyses")
    .delete()
    .eq("id", id)
    .eq("device_id", deviceId);

  if (error) {
    console.error("Supabase delete error:", error);
  }
}