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

  const [growthRes, plantsRes] = await Promise.all([
    supabase
      .from("growth")
      .select("sample_code, hst, height_cm, leaf_count, measured_at")
      .order("measured_at", { ascending: false })
      .limit(200),
    supabase.from("plants").select("sample_code, grp"),
  ]);

  if (growthRes.error) {
    return handleSupabaseError(growthRes.error, "Gagal memuat data pertumbuhan.");
  }

  const grpMap = new Map(
    (plantsRes.data || []).map((p) => [p.sample_code, p.grp])
  );

  const rows = (growthRes.data || []).map((row) => ({
    grp: grpMap.get(row.sample_code) || row.sample_code?.[0] || "",
    sample_code: row.sample_code,
    hst: row.hst,
    height_cm: row.height_cm,
    leaf_count: row.leaf_count,
    measured_at: row.measured_at,
  }));

  return NextResponse.json(rows, { status: 200 });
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

  const hst = parseNonNegNumber(body.hst, "HST", { integer: true });
  if (hst.error) return apiError(hst.error, 422);

  const height = parseNonNegNumber(body.height_cm, "Tinggi (cm)");
  if (height.error) return apiError(height.error, 422);

  const leaves = parseNonNegNumber(body.leaf_count, "Jumlah daun", {
    integer: true,
  });
  if (leaves.error) return apiError(leaves.error, 422);

  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("growth")
    .upsert(
      {
        sample_code: sampleCode,
        hst: hst.value,
        height_cm: height.value,
        leaf_count: leaves.value,
        measured_at: new Date().toISOString(),
      },
      { onConflict: "sample_code,hst" }
    )
    .select()
    .single();

  if (error) {
    return handleSupabaseError(error, "Gagal menyimpan data pertumbuhan individu.");
  }

  return NextResponse.json(data, { status: 200 });
}

