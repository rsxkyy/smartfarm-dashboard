import { createSupabaseClient } from "../../../lib/supabase";
import {
  apiError,
  handleSupabaseError,
  parseNonNegNumber,
} from "../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("harvest")
    .select("sample_code, fresh_weight_g, harvested_at")
    .order("sample_code", { ascending: true });

  if (error) {
    return handleSupabaseError(error, "Gagal memuat data panen.");
  }

  return NextResponse.json(data || [], { status: 200 });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return apiError("Body JSON tidak valid.", 400);
  }

  const sampleCode = String(body.sample_code || "").trim();
  if (!sampleCode) {
    return apiError("Kode sampel wajib dipilih.", 422);
  }

  const weight = parseNonNegNumber(body.fresh_weight_g, "Bobot segar (g)");
  if (weight.error) return apiError(weight.error, 422);

  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("harvest")
    .upsert(
      {
        sample_code: sampleCode,
        fresh_weight_g: weight.value,
        harvested_at: new Date().toISOString(),
      },
      { onConflict: "sample_code" }
    )
    .select()
    .single();

  if (error) {
    return handleSupabaseError(error, "Gagal menyimpan bobot panen.");
  }

  return NextResponse.json(data, { status: 200 });
}

