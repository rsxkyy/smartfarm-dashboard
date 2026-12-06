import { createSupabaseClient } from "../../../lib/supabase";
import { handleSupabaseError } from "../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("analysis_results")
    .select(
      "parameter, mean_a, sd_a, mean_b, sd_b, diff, diff_pct, shapiro_p_a, shapiro_p_b, levene_p, test_used, p_value, effect_type, effect_size, significant, analyzed_at"
    );

  if (error) {
    return handleSupabaseError(error, "Gagal memuat hasil analisis.");
  }

  return NextResponse.json(data || [], { status: 200 });
}

