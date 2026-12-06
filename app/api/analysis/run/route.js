import { createSupabaseClient } from "../../../../lib/supabase";
import {
  getHarvestMeasurements,
  getLatestPlantMeasurements,
  handleSupabaseError,
} from "../../../../lib/researchApi";
import { analyzeParameter } from "../../../../lib/stats";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = createSupabaseClient();

  const [plantsRes, growthRes, harvestRes] = await Promise.all([
    supabase.from("plants").select("sample_code, grp"),
    supabase
      .from("growth")
      .select("sample_code, hst, height_cm, leaf_count, measured_at"),
    supabase.from("harvest").select("sample_code, fresh_weight_g"),
  ]);

  if (plantsRes.error) {
    return handleSupabaseError(plantsRes.error, "Gagal memuat daftar tanaman.");
  }
  if (growthRes.error) {
    return handleSupabaseError(growthRes.error, "Gagal memuat data pertumbuhan.");
  }
  if (harvestRes.error) {
    return handleSupabaseError(harvestRes.error, "Gagal memuat data panen.");
  }

  const plantGroupMap = new Map(
    (plantsRes.data || []).map((p) => [p.sample_code, p.grp])
  );

  const { heightA, heightB, leafA, leafB } = getLatestPlantMeasurements(
    growthRes.data || [],
    plantGroupMap
  );
  const { freshA, freshB } = getHarvestMeasurements(
    harvestRes.data || [],
    plantGroupMap
  );

  const candidates = [
    analyzeParameter("height", heightA, heightB),
    analyzeParameter("leaf_count", leafA, leafB),
    analyzeParameter("fresh_weight", freshA, freshB),
  ].filter(Boolean);

  // Clear previous results so skipped parameters do not retain stale rows
  const delRes = await supabase
    .from("analysis_results")
    .delete()
    .neq("parameter", "__never__");

  if (delRes.error) {
    return handleSupabaseError(delRes.error, "Gagal memperbarui hasil analisis.");
  }

  if (candidates.length > 0) {
    const now = new Date().toISOString();
    const rows = candidates.map((r) => ({ ...r, analyzed_at: now }));
    const insRes = await supabase
      .from("analysis_results")
      .upsert(rows, { onConflict: "parameter" })
      .select();

    if (insRes.error) {
      return handleSupabaseError(insRes.error, "Gagal menyimpan hasil analisis.");
    }
    return NextResponse.json(insRes.data || rows, { status: 200 });
  }

  return NextResponse.json([], { status: 200 });
}

