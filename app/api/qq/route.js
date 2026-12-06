import { createSupabaseClient } from "../../../lib/supabase";
import {
  getHarvestMeasurements,
  getLatestPlantMeasurements,
  handleSupabaseError,
} from "../../../lib/researchApi";
import { qqProbplot } from "../../../lib/stats";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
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

  const sets = [
    { parameter: "height", group: "A", values: heightA },
    { parameter: "height", group: "B", values: heightB },
    { parameter: "leaf_count", group: "A", values: leafA },
    { parameter: "leaf_count", group: "B", values: leafB },
    { parameter: "fresh_weight", group: "A", values: freshA },
    { parameter: "fresh_weight", group: "B", values: freshB },
  ];

  const out = [];
  for (const item of sets) {
    const qq = qqProbplot(item.values);
    if (!qq) continue;
    out.push({
      parameter: item.parameter,
      group: item.group,
      ...qq,
    });
  }

  return NextResponse.json(out, { status: 200 });
}

