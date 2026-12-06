import { createSupabaseClient } from "../../../lib/supabase";
import {
  apiError,
  handleSupabaseError,
  parseNonNegNumber,
  validateGroup,
} from "../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("group_growth")
    .select("grp, hst, height_cm, leaf_count, n_measured, measured_at")
    .order("measured_at", { ascending: false })
    .limit(200);

  if (error) {
    return handleSupabaseError(error, "Gagal memuat ringkasan pertumbuhan.");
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

  const grp = String(body.group_code ?? body.grp ?? "").trim().toUpperCase();
  const grpErr = validateGroup(grp);
  if (grpErr) return apiError(grpErr, 422);

  const hst = parseNonNegNumber(body.hst, "HST", { integer: true });
  if (hst.error) return apiError(hst.error, 422);

  const height = parseNonNegNumber(body.height_cm, "Tinggi (cm)");
  if (height.error) return apiError(height.error, 422);

  const leaves = parseNonNegNumber(body.leaf_count, "Jumlah daun");
  if (leaves.error) return apiError(leaves.error, 422);

  const nMeasured = parseNonNegNumber(
    body.n_measured ?? 5,
    "Jumlah tanaman diukur",
    { integer: true }
  );
  if (nMeasured.error) return apiError(nMeasured.error, 422);
  if (nMeasured.value < 1) {
    return apiError("Jumlah tanaman diukur minimal 1.", 422);
  }

  const supabase = createSupabaseClient();
  const { data, error } = await supabase
    .from("group_growth")
    .upsert(
      {
        grp,
        hst: hst.value,
        height_cm: height.value,
        leaf_count: leaves.value,
        n_measured: nMeasured.value,
        measured_at: new Date().toISOString(),
      },
      { onConflict: "grp,hst" }
    )
    .select()
    .single();

  if (error) {
    return handleSupabaseError(error, "Gagal menyimpan ringkasan pertumbuhan.");
  }

  return NextResponse.json(data, { status: 200 });
}

