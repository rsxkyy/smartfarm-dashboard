import { createSupabaseClient } from "../../../../lib/supabase";
import { handleSupabaseError } from "../../../../lib/researchApi";
import { mean, sampleStd } from "../../../../lib/stats";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseClient();

  const [growthRes, groupGrowthRes, plantsRes] = await Promise.all([
    supabase.from("growth").select("sample_code, hst, height_cm, leaf_count"),
    supabase
      .from("group_growth")
      .select("grp, hst, height_cm, leaf_count"),
    supabase.from("plants").select("sample_code, grp"),
  ]);

  if (growthRes.error) {
    return handleSupabaseError(growthRes.error, "Gagal memuat ringkasan pertumbuhan.");
  }
  if (groupGrowthRes.error) {
    return handleSupabaseError(
      groupGrowthRes.error,
      "Gagal memuat data ringkasan kelompok."
    );
  }

  const grpMap = new Map(
    (plantsRes.data || []).map((p) => [p.sample_code, p.grp])
  );

  // Bucket individual data by (grp, hst)
  const buckets = new Map();
  for (const row of growthRes.data || []) {
    const grp = grpMap.get(row.sample_code) || row.sample_code?.[0];
    if (grp !== "A" && grp !== "B") continue;
    const key = `${grp}::${row.hst}`;
    if (!buckets.has(key)) {
      buckets.set(key, { grp, hst: row.hst, heights: [], leaves: [] });
    }
    const b = buckets.get(key);
    if (row.height_cm !== null && row.height_cm !== undefined) {
      b.heights.push(Number(row.height_cm));
    }
    if (row.leaf_count !== null && row.leaf_count !== undefined) {
      b.leaves.push(Number(row.leaf_count));
    }
  }

  const results = [];
  for (const b of buckets.values()) {
    results.push({
      grp: b.grp,
      hst: b.hst,
      h_mean: mean(b.heights),
      h_sd: sampleStd(b.heights),
      l_mean: mean(b.leaves),
      l_sd: sampleStd(b.leaves),
    });
  }

  // Fallback to group_growth when no individual rows exist for that (grp, hst)
  for (const row of groupGrowthRes.data || []) {
    const key = `${row.grp}::${row.hst}`;
    if (buckets.has(key)) continue;
    results.push({
      grp: row.grp,
      hst: row.hst,
      h_mean:
        row.height_cm !== null && row.height_cm !== undefined
          ? Number(row.height_cm)
          : null,
      h_sd: null,
      l_mean:
        row.leaf_count !== null && row.leaf_count !== undefined
          ? Number(row.leaf_count)
          : null,
      l_sd: null,
    });
  }

  results.sort((a, b) => a.hst - b.hst || a.grp.localeCompare(b.grp));
  return NextResponse.json(results, { status: 200 });
}

