import { createSupabaseClient } from "../../../../../lib/supabase";
import {
  apiError,
  handleSupabaseError,
  parseNonNegNumber,
  validateGroup,
} from "../../../../../lib/researchApi";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function DELETE(_request, { params }) {
  const { grp, hst } = await params;
  const group = decodeURIComponent(grp || "").trim().toUpperCase();
  const grpErr = validateGroup(group);
  if (grpErr) return apiError(grpErr, 400);

  const parsedHst = parseNonNegNumber(hst, "HST", { integer: true });
  if (parsedHst.error) return apiError(parsedHst.error, 400);

  const supabase = createSupabaseClient();
  const { error } = await supabase
    .from("group_growth")
    .delete()
    .eq("grp", group)
    .eq("hst", parsedHst.value);

  if (error) {
    return handleSupabaseError(error, "Gagal menghapus ringkasan pertumbuhan.");
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}

