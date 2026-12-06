import { createSupabaseClient } from "../../../../../lib/supabase";
import {
  apiError,
  handleSupabaseError,
  parseNonNegNumber,
} from "../../../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function DELETE(_request, { params }) {
  const { sample_code, hst } = await params;
  const code = decodeURIComponent(sample_code || "").trim();
  if (!code) {
    return apiError("Kode sampel tidak valid.", 400);
  }

  const parsedHst = parseNonNegNumber(hst, "HST", { integer: true });
  if (parsedHst.error) return apiError(parsedHst.error, 400);

  const supabase = createSupabaseClient();
  const { error } = await supabase
    .from("growth")
    .delete()
    .eq("sample_code", code)
    .eq("hst", parsedHst.value);

  if (error) {
    return handleSupabaseError(error, "Gagal menghapus data pertumbuhan.");
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}

